import mongoose from "mongoose";
declare const kycStatuses: readonly ["none", "pending", "approved", "rejected"];
declare const docTypes: readonly ["id", "passport"];
export type KycStatus = (typeof kycStatuses)[number];
export type KycDocumentType = (typeof docTypes)[number];
export declare const Kyc: mongoose.Model<{
    userId: mongoose.Types.ObjectId;
    status: "none" | "pending" | "approved" | "rejected";
    firstName: string;
    lastName: string;
    birthDate: string;
    country: string;
    documentType: "id" | "passport";
    documentFileName?: string | null | undefined;
    submittedAt?: NativeDate | null | undefined;
    rejectionReason?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {}, {
    id: string;
}, mongoose.Document<unknown, {}, {
    userId: mongoose.Types.ObjectId;
    status: "none" | "pending" | "approved" | "rejected";
    firstName: string;
    lastName: string;
    birthDate: string;
    country: string;
    documentType: "id" | "passport";
    documentFileName?: string | null | undefined;
    submittedAt?: NativeDate | null | undefined;
    rejectionReason?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, {
    timestamps: true;
}> & Omit<{
    userId: mongoose.Types.ObjectId;
    status: "none" | "pending" | "approved" | "rejected";
    firstName: string;
    lastName: string;
    birthDate: string;
    country: string;
    documentType: "id" | "passport";
    documentFileName?: string | null | undefined;
    submittedAt?: NativeDate | null | undefined;
    rejectionReason?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    userId: mongoose.Types.ObjectId;
    status: "none" | "pending" | "approved" | "rejected";
    firstName: string;
    lastName: string;
    birthDate: string;
    country: string;
    documentType: "id" | "passport";
    documentFileName?: string | null | undefined;
    submittedAt?: NativeDate | null | undefined;
    rejectionReason?: string | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, {
    userId: mongoose.Types.ObjectId;
    status: "none" | "pending" | "approved" | "rejected";
    firstName: string;
    lastName: string;
    birthDate: string;
    country: string;
    documentType: "id" | "passport";
    documentFileName?: string | null | undefined;
    submittedAt?: NativeDate | null | undefined;
    rejectionReason?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & Omit<{
    userId: mongoose.Types.ObjectId;
    status: "none" | "pending" | "approved" | "rejected";
    firstName: string;
    lastName: string;
    birthDate: string;
    country: string;
    documentType: "id" | "passport";
    documentFileName?: string | null | undefined;
    submittedAt?: NativeDate | null | undefined;
    rejectionReason?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, unknown, {
    userId: mongoose.Types.ObjectId;
    status: "none" | "pending" | "approved" | "rejected";
    firstName: string;
    lastName: string;
    birthDate: string;
    country: string;
    documentType: "id" | "passport";
    documentFileName?: string | null | undefined;
    submittedAt?: NativeDate | null | undefined;
    rejectionReason?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>, {
    userId: mongoose.Types.ObjectId;
    status: "none" | "pending" | "approved" | "rejected";
    firstName: string;
    lastName: string;
    birthDate: string;
    country: string;
    documentType: "id" | "passport";
    documentFileName?: string | null | undefined;
    submittedAt?: NativeDate | null | undefined;
    rejectionReason?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
export {};
//# sourceMappingURL=Kyc.d.ts.map