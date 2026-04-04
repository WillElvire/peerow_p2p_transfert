"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.toPublicUser = toPublicUser;
exports.register = register;
exports.login = login;
exports.getMe = getMe;
exports.updateMe = updateMe;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const User_1 = require("../models/User");
const jwt_1 = require("../lib/jwt");
const errors_1 = require("./errors");
function toPublicUser(u) {
    return { id: String(u._id), email: u.email, name: u.name };
}
async function register(body) {
    if (body == null || typeof body !== "object") {
        throw new errors_1.ServiceError(400, "Corps JSON attendu (email, password, name)");
    }
    const { email, password, name } = body;
    if (typeof email !== "string" || !email.trim()) {
        throw new errors_1.ServiceError(400, "Email requis");
    }
    if (typeof password !== "string" || password.length < 8) {
        throw new errors_1.ServiceError(400, "Mot de passe : au moins 8 caractères");
    }
    const local = email.trim().split("@")[0] ?? "";
    const displayName = typeof name === "string" && name.trim()
        ? name.trim()
        : local || "Utilisateur";
    const passwordHash = await bcryptjs_1.default.hash(password, 10);
    const user = await User_1.User.create({
        email: email.trim().toLowerCase(),
        passwordHash,
        name: displayName,
    });
    let token;
    try {
        token = (0, jwt_1.signUserToken)(String(user._id));
    }
    catch {
        throw new errors_1.ServiceError(500, "Configuration JWT invalide (secret manquant ou refusé).");
    }
    return { token, user: toPublicUser(user) };
}
async function login(body) {
    const { email, password } = body;
    if (typeof email !== "string" || typeof password !== "string") {
        throw new errors_1.ServiceError(400, "Email et mot de passe requis");
    }
    const user = await User_1.User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
        throw new errors_1.ServiceError(401, "Identifiants incorrects");
    }
    const ok = await bcryptjs_1.default.compare(password, user.passwordHash);
    if (!ok) {
        throw new errors_1.ServiceError(401, "Identifiants incorrects");
    }
    let token;
    try {
        token = (0, jwt_1.signUserToken)(String(user._id));
    }
    catch {
        throw new errors_1.ServiceError(500, "Configuration JWT invalide (secret manquant ou refusé).");
    }
    return { token, user: toPublicUser(user) };
}
async function getMe(userId) {
    if (!userId) {
        throw new errors_1.ServiceError(401, "Authentification requise");
    }
    const user = await User_1.User.findById(userId).lean();
    if (!user) {
        throw new errors_1.ServiceError(404, "Utilisateur introuvable");
    }
    return { user: toPublicUser(user) };
}
async function updateMe(userId, body) {
    if (!userId) {
        throw new errors_1.ServiceError(401, "Authentification requise");
    }
    const { name } = body;
    if (typeof name !== "string" || !name.trim()) {
        throw new errors_1.ServiceError(400, "Nom requis");
    }
    const user = await User_1.User.findByIdAndUpdate(userId, { name: name.trim() }, { new: true }).lean();
    if (!user) {
        throw new errors_1.ServiceError(404, "Utilisateur introuvable");
    }
    return { user: toPublicUser(user) };
}
//# sourceMappingURL=authService.js.map