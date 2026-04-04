"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = requireAuth;
const jwt_1 = require("../lib/jwt");
function requireAuth(req, res, next) {
    const header = req.headers.authorization;
    const token = typeof header === "string" && header.startsWith("Bearer ")
        ? header.slice(7)
        : null;
    if (!token) {
        res.status(401).json({ error: "Authentification requise" });
        return;
    }
    try {
        const { sub } = (0, jwt_1.verifyUserToken)(token);
        req.userId = sub;
        next();
    }
    catch {
        res.status(401).json({ error: "Session invalide ou expirée" });
    }
}
//# sourceMappingURL=auth.js.map