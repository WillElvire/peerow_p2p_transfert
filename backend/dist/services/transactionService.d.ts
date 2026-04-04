export type BeneficiaryBankPayload = {
    bankName?: string;
    iban?: string;
    bic?: string;
    accountNumber?: string;
};
/** Normalise les coordonnées bancaires (requête ou document Mongo). */
export declare function normalizeBeneficiaryBank(raw: unknown): BeneficiaryBankPayload | undefined;
export declare function serializeTx(doc: {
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
}): {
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
};
export declare function createTransfer(userId: string | undefined, body: Record<string, unknown>): Promise<{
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
}>;
export declare function listTransactionsForUser(userId: string | undefined, query: {
    page?: string;
    limit?: string;
    status?: string;
}): Promise<{
    items: {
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
    }[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}>;
//# sourceMappingURL=transactionService.d.ts.map