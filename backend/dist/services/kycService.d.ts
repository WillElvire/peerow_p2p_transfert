import type { KycDocumentType } from "../models/Kyc";
export declare function kycToClient(doc: {
    status: string;
    firstName?: string | null;
    lastName?: string | null;
    birthDate?: string | null;
    country?: string | null;
    documentType?: string | null;
    documentFileName?: string | null;
    submittedAt?: Date | null;
    rejectionReason?: string | null;
} | null): {
    status: string;
    firstName: string;
    lastName: string;
    birthDate: string;
    country: string;
    documentType: KycDocumentType;
    documentFileName: string | null;
    submittedAt: string | null;
    rejectionReason: string | null;
};
export declare function getKycForUser(userId: string | undefined): Promise<{
    status: string;
    firstName: string;
    lastName: string;
    birthDate: string;
    country: string;
    documentType: KycDocumentType;
    documentFileName: string | null;
    submittedAt: string | null;
    rejectionReason: string | null;
}>;
export declare function patchKycDraft(userId: string | undefined, body: Record<string, unknown>): Promise<{
    status: string;
    firstName: string;
    lastName: string;
    birthDate: string;
    country: string;
    documentType: KycDocumentType;
    documentFileName: string | null;
    submittedAt: string | null;
    rejectionReason: string | null;
}>;
export declare function submitKycForUser(userId: string | undefined, body: Record<string, unknown>): Promise<{
    status: string;
    firstName: string;
    lastName: string;
    birthDate: string;
    country: string;
    documentType: KycDocumentType;
    documentFileName: string | null;
    submittedAt: string | null;
    rejectionReason: string | null;
}>;
export declare function demoApproveKycForUser(userId: string | undefined): Promise<{
    status: string;
    firstName: string;
    lastName: string;
    birthDate: string;
    country: string;
    documentType: KycDocumentType;
    documentFileName: string | null;
    submittedAt: string | null;
    rejectionReason: string | null;
}>;
//# sourceMappingURL=kycService.d.ts.map