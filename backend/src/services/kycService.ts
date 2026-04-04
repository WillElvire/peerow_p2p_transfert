import { Kyc } from "../models/Kyc";
import type { KycDocumentType } from "../models/Kyc";
import { ServiceError } from "./errors";

function defaultKyc() {
  return {
    status: "none" as const,
    firstName: "",
    lastName: "",
    birthDate: "",
    country: "",
    documentType: "id" as KycDocumentType,
    documentFileName: null as string | null,
    submittedAt: null as string | null,
    rejectionReason: null as string | null,
  };
}

export function kycToClient(
  doc: {
    status: string;
    firstName?: string | null;
    lastName?: string | null;
    birthDate?: string | null;
    country?: string | null;
    documentType?: string | null;
    documentFileName?: string | null;
    submittedAt?: Date | null;
    rejectionReason?: string | null;
  } | null,
) {
  if (!doc) return defaultKyc();
  return {
    status: doc.status,
    firstName: doc.firstName ?? "",
    lastName: doc.lastName ?? "",
    birthDate: doc.birthDate ?? "",
    country: doc.country ?? "",
    documentType: (doc.documentType ?? "id") as KycDocumentType,
    documentFileName: doc.documentFileName ?? null,
    submittedAt: doc.submittedAt ? doc.submittedAt.toISOString() : null,
    rejectionReason: doc.rejectionReason ?? null,
  };
}

interface KycIdentityFields {
  firstName?: string;
  lastName?: string;
  birthDate?: string;
  country?: string;
  documentType?: "id" | "passport";
}

function applyIdentityFromBody(doc: KycIdentityFields, b: Record<string, unknown>): void {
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
    if (dt === "id" || dt === "passport") doc.documentType = dt;
  }
}

async function getOrCreateDoc(userId: string | undefined) {
  if (!userId) {
    throw new ServiceError(401, "Authentification requise");
  }
  let doc = await Kyc.findOne({ userId });
  if (!doc) {
    doc = await Kyc.create({ userId });
  }
  return doc;
}

export async function getKycForUser(userId: string | undefined) {
  if (!userId) {
    throw new ServiceError(401, "Authentification requise");
  }
  const doc = await Kyc.findOne({ userId });
  return kycToClient(doc);
}

export async function patchKycDraft(
  userId: string | undefined,
  body: Record<string, unknown>,
) {
  const doc = await getOrCreateDoc(userId);
  if (doc.status === "approved") {
    throw new ServiceError(400, "Le KYC est déjà validé");
  }
  applyIdentityFromBody(doc, body);
  await doc.save();
  return kycToClient(doc);
}

export async function submitKycForUser(
  userId: string | undefined,
  body: Record<string, unknown>,
) {
  const doc = await getOrCreateDoc(userId);
  if (doc.status === "approved") {
    throw new ServiceError(400, "Déjà validé");
  }
  applyIdentityFromBody(doc, body);
  const fileName =
    typeof body.documentFileName === "string"
      ? body.documentFileName.trim()
      : "";
  if (!fileName) {
    throw new ServiceError(
      400,
      "Nom de fichier requis pour la soumission",
    );
  }
  doc.documentFileName = fileName;
  doc.status = "pending";
  doc.submittedAt = new Date();
  await doc.save();
  return kycToClient(doc);
}

export async function demoApproveKycForUser(userId: string | undefined) {
  const doc = await getOrCreateDoc(userId);
  doc.status = "approved";
  doc.rejectionReason = null;
  await doc.save();
  return kycToClient(doc);
}
