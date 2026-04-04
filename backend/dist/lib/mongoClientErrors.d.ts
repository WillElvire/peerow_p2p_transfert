import { ServiceError } from "../services/errors";
/**
 * Transforme les erreurs MongoDB / Mongoose courantes en ServiceError (message API lisible).
 */
export declare function mapMongoClientError(err: unknown): ServiceError | null;
//# sourceMappingURL=mongoClientErrors.d.ts.map