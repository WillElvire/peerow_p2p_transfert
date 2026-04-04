import mongoose from "mongoose";
import { ServiceError } from "../services/errors";

type MongoLikeError = {
  code?: number;
  codeName?: string;
  name?: string;
  message?: string;
  errorResponse?: {
    code?: number;
    codeName?: string;
    errmsg?: string;
  };
};

/**
 * Transforme les erreurs MongoDB / Mongoose courantes en ServiceError (message API lisible).
 */
export function mapMongoClientError(err: unknown): ServiceError | null {
  if (err instanceof mongoose.Error.ValidationError) {
    const msg = Object.values(err.errors)
      .map((e) => e.message)
      .join(" · ");
    return new ServiceError(400, msg || "Données invalides");
  }

  if (typeof err !== "object" || err === null) {
    return null;
  }

  const e = err as MongoLikeError;
  const code = e.code ?? e.errorResponse?.code;
  const codeName = e.codeName ?? e.errorResponse?.codeName;
  const errmsg =
    typeof e.message === "string"
      ? e.message
      : typeof e.errorResponse?.errmsg === "string"
        ? e.errorResponse.errmsg
        : "";

  if (
    code === 11000 ||
    errmsg.includes("E11000") ||
    errmsg.includes("duplicate key")
  ) {
    if (/email/i.test(errmsg)) {
      return new ServiceError(409, "Cet email est déjà utilisé");
    }
    return new ServiceError(409, "Cette ressource existe déjà (contrainte unique).");
  }

  if (
    code === 13 ||
    codeName === "Unauthorized" ||
    /requires authentication|not authorized on|unauthorized/i.test(errmsg)
  ) {
    return new ServiceError(
      503,
      "MongoDB exige une authentification. Dans .env, utilisez une URI avec identifiants, " +
        "ex. mongodb://USER:PASSWORD@localhost:27017/peerow?authSource=admin " +
        "(encodez les caractères spéciaux du mot de passe dans l’URL).",
    );
  }

  if (
    e.name === "MongoServerSelectionError" ||
    e.name === "MongoNetworkError" ||
    /connect ECONNREFUSED|topology was destroyed|ENOTFOUND/i.test(errmsg)
  ) {
    return new ServiceError(
      503,
      "Base de données indisponible. Vérifiez que MongoDB est démarré et que MONGO_URI est correct.",
    );
  }

  return null;
}
