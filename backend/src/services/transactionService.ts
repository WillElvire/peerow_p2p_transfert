import { Kyc } from "../models/Kyc";
import { Transaction } from "../models/Transaction";
import { Notification } from "../models/Notification";
import { ServiceError } from "./errors";

export type BeneficiaryBankPayload = {
  bankName?: string;
  iban?: string;
  bic?: string;
  accountNumber?: string;
};

/** Normalise les coordonnées bancaires (requête ou document Mongo). */
export function normalizeBeneficiaryBank(
  raw: unknown,
): BeneficiaryBankPayload | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const o = raw as Record<string, unknown>;
  const pick = (key: string, max: number): string | undefined => {
    const v = o[key];
    if (typeof v !== "string") return undefined;
    const t = v.trim();
    if (!t) return undefined;
    return t.slice(0, max);
  };
  const bankName = pick("bankName", 120);
  let iban = pick("iban", 64);
  if (iban) iban = iban.replace(/\s/g, "").toUpperCase().slice(0, 34);
  let bic = pick("bic", 20);
  if (bic) bic = bic.replace(/\s/g, "").toUpperCase().slice(0, 11);
  const accountNumber = pick("accountNumber", 64);
  const out: BeneficiaryBankPayload = {};
  if (bankName) out.bankName = bankName;
  if (iban) out.iban = iban;
  if (bic) out.bic = bic;
  if (accountNumber) out.accountNumber = accountNumber;
  return Object.keys(out).length > 0 ? out : undefined;
}

export function serializeTx(doc: {
  _id: unknown;
  createdAt: Date;
  amount: number;
  currencyFrom: string;
  currencyTo: string;
  amountTo?: number | null;
  beneficiary: string;
  beneficiaryBank?: unknown;
  corridor: string;
  reference?: string | null;
  status: string;
}) {
  const out: {
    id: string;
    createdAt: string;
    amount: number;
    currencyFrom: string;
    currencyTo: string;
    amountTo: number | null;
    beneficiary: string;
    corridor: string;
    status: string;
    reference?: string;
    beneficiaryBank?: BeneficiaryBankPayload;
  } = {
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
  if (bank) out.beneficiaryBank = bank;
  return out;
}

function parseCreatePayload(body: Record<string, unknown>) {
  const amount =
    typeof body.amount === "number"
      ? body.amount
      : typeof body.amount === "string"
        ? parseFloat(body.amount.replace(",", "."))
        : NaN;
  const currencyFrom =
    typeof body.currencyFrom === "string"
      ? body.currencyFrom.trim().toUpperCase()
      : "";
  const currencyTo =
    typeof body.currencyTo === "string"
      ? body.currencyTo.trim().toUpperCase()
      : "";
  const beneficiary =
    typeof body.beneficiary === "string" ? body.beneficiary.trim() : "";
  const corridor =
    typeof body.corridor === "string" ? body.corridor.trim() : "";
  const refRaw =
    typeof body.reference === "string" ? body.reference.trim() : "";
  let amountTo: number | null = null;
  if (typeof body.amountTo === "number" && Number.isFinite(body.amountTo)) {
    amountTo = body.amountTo;
  } else if (typeof body.amountTo === "string") {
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

export async function createTransfer(
  userId: string | undefined,
  body: Record<string, unknown>,
) {
  if (!userId) {
    throw new ServiceError(401, "Authentification requise");
  }
  const kyc = await Kyc.findOne({ userId });
  if (!kyc || kyc.status !== "approved") {
    throw new ServiceError(
      403,
      "KYC approuvé requis pour envoyer des fonds",
    );
  }
  const {
    amount,
    currencyFrom,
    currencyTo,
    beneficiary,
    corridor,
    refRaw,
    amountTo,
    beneficiaryBank,
  } = parseCreatePayload(body);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new ServiceError(400, "Montant invalide");
  }
  if (!currencyFrom || !currencyTo) {
    throw new ServiceError(400, "Devises requises");
  }
  if (!beneficiary) {
    throw new ServiceError(400, "Bénéficiaire requis");
  }
  if (!corridor) {
    throw new ServiceError(400, "Corridor requis");
  }

  const tx = await Transaction.create({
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
  await Notification.create({
    userId,
    title: "Transfert initié",
    body: `${amount} ${currencyFrom} → ${beneficiary}`,
    kind: "transfer",
  });
  return serializeTx(tx);
}

export async function listTransactionsForUser(
  userId: string | undefined,
  query: { page?: string; limit?: string; status?: string },
) {
  if (!userId) {
    throw new ServiceError(401, "Authentification requise");
  }
  const page = Math.max(1, parseInt(String(query.page ?? "1"), 10) || 1);
  const limitRaw = parseInt(String(query.limit ?? "20"), 10);
  const limit = Math.min(100, Math.max(1, limitRaw || 20));
  const statusQ = typeof query.status === "string" ? query.status : "all";
  const filter: { userId: string; status?: string } = { userId };
  if (
    statusQ !== "all" &&
    ["pending", "processing", "completed", "failed"].includes(statusQ)
  ) {
    filter.status = statusQ;
  }
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Transaction.countDocuments(filter),
  ]);
  return {
    items: items.map((d) =>
      serializeTx({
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
      }),
    ),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  };
}
