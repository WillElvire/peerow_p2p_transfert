"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeBeneficiaryBank = normalizeBeneficiaryBank;
exports.serializeTx = serializeTx;
exports.createTransfer = createTransfer;
exports.listTransactionsForUser = listTransactionsForUser;
const Kyc_1 = require("../models/Kyc");
const Transaction_1 = require("../models/Transaction");
const Notification_1 = require("../models/Notification");
const errors_1 = require("./errors");
/** Normalise les coordonnées bancaires (requête ou document Mongo). */
function normalizeBeneficiaryBank(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw))
        return undefined;
    const o = raw;
    const pick = (key, max) => {
        const v = o[key];
        if (typeof v !== "string")
            return undefined;
        const t = v.trim();
        if (!t)
            return undefined;
        return t.slice(0, max);
    };
    const bankName = pick("bankName", 120);
    let iban = pick("iban", 64);
    if (iban)
        iban = iban.replace(/\s/g, "").toUpperCase().slice(0, 34);
    let bic = pick("bic", 20);
    if (bic)
        bic = bic.replace(/\s/g, "").toUpperCase().slice(0, 11);
    const accountNumber = pick("accountNumber", 64);
    const out = {};
    if (bankName)
        out.bankName = bankName;
    if (iban)
        out.iban = iban;
    if (bic)
        out.bic = bic;
    if (accountNumber)
        out.accountNumber = accountNumber;
    return Object.keys(out).length > 0 ? out : undefined;
}
function serializeTx(doc) {
    const out = {
        id: String(doc._id),
        createdAt: doc.createdAt.toISOString(),
        amount: doc.amount,
        currencyFrom: doc.currencyFrom,
        currencyTo: doc.currencyTo,
        amountTo: doc.amountTo === undefined ? null : doc.amountTo,
        beneficiary: doc.beneficiary,
        corridor: doc.corridor,
        status: doc.status,
    };
    const ref = doc.reference;
    if (typeof ref === "string" && ref.length > 0) {
        out.reference = ref;
    }
    const bank = normalizeBeneficiaryBank(doc.beneficiaryBank);
    if (bank)
        out.beneficiaryBank = bank;
    return out;
}
function parseCreatePayload(body) {
    const amount = typeof body.amount === "number"
        ? body.amount
        : typeof body.amount === "string"
            ? parseFloat(body.amount.replace(",", "."))
            : NaN;
    const currencyFrom = typeof body.currencyFrom === "string"
        ? body.currencyFrom.trim().toUpperCase()
        : "";
    const currencyTo = typeof body.currencyTo === "string"
        ? body.currencyTo.trim().toUpperCase()
        : "";
    const beneficiary = typeof body.beneficiary === "string" ? body.beneficiary.trim() : "";
    const corridor = typeof body.corridor === "string" ? body.corridor.trim() : "";
    const refRaw = typeof body.reference === "string" ? body.reference.trim() : "";
    let amountTo = null;
    if (typeof body.amountTo === "number" && Number.isFinite(body.amountTo)) {
        amountTo = body.amountTo;
    }
    else if (typeof body.amountTo === "string") {
        const p = parseFloat(body.amountTo);
        amountTo = Number.isFinite(p) ? p : null;
    }
    const beneficiaryBank = normalizeBeneficiaryBank(body.beneficiaryBank);
    return {
        amount,
        currencyFrom,
        currencyTo,
        beneficiary,
        corridor,
        refRaw,
        amountTo,
        beneficiaryBank,
    };
}
async function createTransfer(userId, body) {
    if (!userId) {
        throw new errors_1.ServiceError(401, "Authentification requise");
    }
    const kyc = await Kyc_1.Kyc.findOne({ userId });
    if (!kyc || kyc.status !== "approved") {
        throw new errors_1.ServiceError(403, "KYC approuvé requis pour envoyer des fonds");
    }
    const { amount, currencyFrom, currencyTo, beneficiary, corridor, refRaw, amountTo, beneficiaryBank, } = parseCreatePayload(body);
    if (!Number.isFinite(amount) || amount <= 0) {
        throw new errors_1.ServiceError(400, "Montant invalide");
    }
    if (!currencyFrom || !currencyTo) {
        throw new errors_1.ServiceError(400, "Devises requises");
    }
    if (!beneficiary) {
        throw new errors_1.ServiceError(400, "Bénéficiaire requis");
    }
    if (!corridor) {
        throw new errors_1.ServiceError(400, "Corridor requis");
    }
    const tx = await Transaction_1.Transaction.create({
        userId,
        amount,
        currencyFrom,
        currencyTo,
        amountTo,
        beneficiary,
        corridor,
        status: "processing",
        ...(refRaw ? { reference: refRaw } : {}),
        ...(beneficiaryBank ? { beneficiaryBank } : {}),
    });
    await Notification_1.Notification.create({
        userId,
        title: "Transfert initié",
        body: `${amount} ${currencyFrom} → ${beneficiary}`,
        kind: "transfer",
    });
    return serializeTx(tx);
}
async function listTransactionsForUser(userId, query) {
    if (!userId) {
        throw new errors_1.ServiceError(401, "Authentification requise");
    }
    const page = Math.max(1, parseInt(String(query.page ?? "1"), 10) || 1);
    const limitRaw = parseInt(String(query.limit ?? "20"), 10);
    const limit = Math.min(100, Math.max(1, limitRaw || 20));
    const statusQ = typeof query.status === "string" ? query.status : "all";
    const filter = { userId };
    if (statusQ !== "all" &&
        ["pending", "processing", "completed", "failed"].includes(statusQ)) {
        filter.status = statusQ;
    }
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
        Transaction_1.Transaction.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        Transaction_1.Transaction.countDocuments(filter),
    ]);
    return {
        items: items.map((d) => serializeTx({
            _id: d._id,
            createdAt: d.createdAt,
            amount: d.amount,
            currencyFrom: d.currencyFrom,
            currencyTo: d.currencyTo,
            amountTo: d.amountTo ?? null,
            beneficiary: d.beneficiary,
            beneficiaryBank: d.beneficiaryBank,
            corridor: d.corridor,
            reference: d.reference,
            status: d.status,
        })),
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
    };
}
//# sourceMappingURL=transactionService.js.map