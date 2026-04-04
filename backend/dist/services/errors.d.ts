/** Erreur métier / validation portée jusqu’au contrôleur pour réponse HTTP. */
export declare class ServiceError extends Error {
    readonly statusCode: number;
    constructor(statusCode: number, message: string);
}
//# sourceMappingURL=errors.d.ts.map