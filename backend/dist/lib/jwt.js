"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signUserToken = signUserToken;
exports.verifyUserToken = verifyUserToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
function secret() {
    const fromEnv = process.env.JWT_SECRET;
    if (typeof fromEnv === "string" && fromEnv.trim().length > 0) {
        return fromEnv.trim();
    }
    return "peerow-dev-secret-change-me";
}
function signUserToken(userId) {
    return jsonwebtoken_1.default.sign({ sub: userId }, secret(), { expiresIn: "7d" });
}
function verifyUserToken(token) {
    const payload = jsonwebtoken_1.default.verify(token, secret());
    if (typeof payload === "object" &&
        payload !== null &&
        "sub" in payload &&
        typeof payload.sub === "string") {
        return { sub: payload.sub };
    }
    throw new Error("Invalid token payload");
}
//# sourceMappingURL=jwt.js.map