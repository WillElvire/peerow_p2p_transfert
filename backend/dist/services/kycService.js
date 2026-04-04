"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.kycToClient = kycToClient;
exports.getKycForUser = getKycForUser;
exports.patchKycDraft = patchKycDraft;
exports.submitKycForUser = submitKycForUser;
exports.demoApproveKycForUser = demoApproveKycForUser;
const Kyc_1 = require("../models/Kyc");
const errors_1 = require("./errors");
function defaultKyc() {
    return {
        status: "none",
        firstName: "",
        lastName: "",
        birthDate: "",
        country: "",
        documentType: "id",
        documentFileName: null,
        submittedAt: null,
        rejectionReason: null,
    };
}
function kycToClient(doc) {
    if (!doc)
        return defaultKyc();
    return {
        status: doc.status,
        firstName: doc.firstName ?? "",
        lastName: doc.lastName ?? "",
        birthDate: doc.birthDate ?? "",
        country: doc.country ?? "",
        documentType: (doc.documentType ?? "id"),
        documentFileName: doc.documentFileName ?? null,
        submittedAt: doc.submittedAt ? doc.submittedAt.toISOString() : null,
        rejectionReason: doc.rejectionReason ?? null,
    };
}
function applyIdentityFromBody(doc, b) {
    if ("firstName" in b && typeof b.firstName === "string") {
        doc.firstName = b.firstName.trim();
    }
    if ("lastName" in b && typeof b.lastName === "string") {
        doc.lastName = b.lastName.trim();
    }
    if ("birthDate" in b && typeof b.birthDate === "string") {
        doc.birthDate = b.birthDate.trim();
    }
    if ("country" in b && typeof b.country === "string") {
        doc.country = b.country.trim();
    }
    if ("documentType" in b) {
        const dt = b.documentType;
        if (dt === "id" || dt === "passport")
            doc.documentType = dt;
    }
}
async function getOrCreateDoc(userId) {
    if (!userId) {
        throw new errors_1.ServiceError(401, "Authentification requise");
    }
    let doc = await Kyc_1.Kyc.findOne({ userId });
    if (!doc) {
        doc = await Kyc_1.Kyc.create({ userId });
    }
    return doc;
}
async function getKycForUser(userId) {
    if (!userId) {
        throw new errors_1.ServiceError(401, "Authentification requise");
    }
    const doc = await Kyc_1.Kyc.findOne({ userId });
    return kycToClient(doc);
}
async function patchKycDraft(userId, body) {
    const doc = await getOrCreateDoc(userId);
    if (doc.status === "approved") {
        throw new errors_1.ServiceError(400, "Le KYC est déjà validé");
    }
    applyIdentityFromBody(doc, body);
    await doc.save();
    return kycToClient(doc);
}
async function submitKycForUser(userId, body) {
    const doc = await getOrCreateDoc(userId);
    if (doc.status === "approved") {
        throw new errors_1.ServiceError(400, "Déjà validé");
    }
    applyIdentityFromBody(doc, body);
    const fileName = typeof body.documentFileName === "string"
        ? body.documentFileName.trim()
        : "";
    if (!fileName) {
        throw new errors_1.ServiceError(400, "Nom de fichier requis pour la soumission");
    }
    doc.documentFileName = fileName;
    doc.status = "pending";
    doc.submittedAt = new Date();
    await doc.save();
    return kycToClient(doc);
}
async function demoApproveKycForUser(userId) {
    const doc = await getOrCreateDoc(userId);
    doc.status = "approved";
    doc.rejectionReason = null;
    await doc.save();
    return kycToClient(doc);
}
//# sourceMappingURL=kycService.js.map