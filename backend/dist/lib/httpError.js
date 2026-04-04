"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleControllerError = handleControllerError;
const errors_1 = require("../services/errors");
const mongoClientErrors_1 = require("./mongoClientErrors");
function handleControllerError(res, err) {
    if (err instanceof errors_1.ServiceError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
    }
    const mongoErr = (0, mongoClientErrors_1.mapMongoClientError)(err);
    if (mongoErr) {
        res.status(mongoErr.statusCode).json({ error: mongoErr.message });
        return;
    }
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
}
//# sourceMappingURL=httpError.js.map