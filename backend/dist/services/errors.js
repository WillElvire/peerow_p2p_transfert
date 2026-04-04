"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServiceError = void 0;
/** Erreur métier / validation portée jusqu’au contrôleur pour réponse HTTP. */
class ServiceError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
        this.name = "ServiceError";
    }
}
exports.ServiceError = ServiceError;
//# sourceMappingURL=errors.js.map