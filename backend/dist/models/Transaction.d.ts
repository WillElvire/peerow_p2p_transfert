import mongoose from "mongoose";
declare const txStatuses: readonly ["pending", "processing", "completed", "failed"];
export type TxStatus = (typeof txStatuses)[number];
export declare const Transaction: mongoose.Model<{
    userId: mongoose.Types.ObjectId;
    status: "pending" | "processing" | "completed" | "failed";
    amount: number;
    currencyFrom: string;
    currencyTo: string;
    beneficiary: string;
    corridor: string;
    amountTo?: number | null | undefined;
    beneficiaryBank?: {
        bankName?: string | null | undefined;
        iban?: string | null | undefined;
        bic?: string | null | undefined;
        accountNumber?: string | null | undefined;
    } | null | undefined;
    reference?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {}, {
    id: string;
}, mongoose.Document<unknown, {}, {
    userId: mongoose.Types.ObjectId;
    status: "pending" | "processing" | "completed" | "failed";
    amount: number;
    currencyFrom: string;
    currencyTo: string;
    beneficiary: string;
    corridor: string;
    amountTo?: number | null | undefined;
    beneficiaryBank?: {
        bankName?: string | null | undefined;
        iban?: string | null | undefined;
        bic?: string | null | undefined;
        accountNumber?: string | null | undefined;
    } | null | undefined;
    reference?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, {
    timestamps: true;
}> & Omit<{
    userId: mongoose.Types.ObjectId;
    status: "pending" | "processing" | "completed" | "failed";
    amount: number;
    currencyFrom: string;
    currencyTo: string;
    beneficiary: string;
    corridor: string;
    amountTo?: number | null | undefined;
    beneficiaryBank?: {
        bankName?: string | null | undefined;
        iban?: string | null | undefined;
        bic?: string | null | undefined;
        accountNumber?: string | null | undefined;
    } | null | undefined;
    reference?: string | null | undefined;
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
    status: "pending" | "processing" | "completed" | "failed";
    amount: number;
    currencyFrom: string;
    currencyTo: string;
    beneficiary: string;
    corridor: string;
    amountTo?: number | null | undefined;
    beneficiaryBank?: {
        bankName?: string | null | undefined;
        iban?: string | null | undefined;
        bic?: string | null | undefined;
        accountNumber?: string | null | undefined;
    } | null | undefined;
    reference?: string | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, {
    userId: mongoose.Types.ObjectId;
    status: "pending" | "processing" | "completed" | "failed";
    amount: number;
    currencyFrom: string;
    currencyTo: string;
    beneficiary: string;
    corridor: string;
    amountTo?: number | null | undefined;
    beneficiaryBank?: {
        bankName?: string | null | undefined;
        iban?: string | null | undefined;
        bic?: string | null | undefined;
        accountNumber?: string | null | undefined;
    } | null | undefined;
    reference?: string | null | undefined;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & Omit<{
    userId: mongoose.Types.ObjectId;
    status: "pending" | "processing" | "completed" | "failed";
    amount: number;
    currencyFrom: string;
    currencyTo: string;
    beneficiary: string;
    corridor: string;
    amountTo?: number | null | undefined;
    beneficiaryBank?: {
        bankName?: string | null | undefined;
        iban?: string | null | undefined;
        bic?: string | null | undefined;
        accountNumber?: string | null | undefined;
    } | null | undefined;
    reference?: string | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, unknown, {
    userId: mongoose.Types.ObjectId;
    status: "pending" | "processing" | "completed" | "failed";
    amount: number;
    currencyFrom: string;
    currencyTo: string;
    beneficiary: string;
    corridor: string;
    amountTo?: number | null | undefined;
    beneficiaryBank?: {
        bankName?: string | null | undefined;
        iban?: string | null | undefined;
        bic?: string | null | undefined;
        accountNumber?: string | null | undefined;
    } | null | undefined;
    reference?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>, {
    userId: mongoose.Types.ObjectId;
    status: "pending" | "processing" | "completed" | "failed";
    amount: number;
    currencyFrom: string;
    currencyTo: string;
    beneficiary: string;
    corridor: string;
    amountTo?: number | null | undefined;
    beneficiaryBank?: {
        bankName?: string | null | undefined;
        iban?: string | null | undefined;
        bic?: string | null | undefined;
        accountNumber?: string | null | undefined;
    } | null | undefined;
    reference?: string | null | undefined;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
export {};
//# sourceMappingURL=Transaction.d.ts.map