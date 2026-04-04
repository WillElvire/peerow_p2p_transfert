"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listForUser = listForUser;
exports.markAllReadForUser = markAllReadForUser;
exports.markOneReadForUser = markOneReadForUser;
const mongoose_1 = __importDefault(require("mongoose"));
const Notification_1 = require("../models/Notification");
const errors_1 = require("./errors");
function toPublicItem(n) {
    return {
        id: String(n._id),
        title: n.title,
        body: n.body,
        read: n.read,
        kind: n.kind,
        createdAt: n.createdAt.toISOString(),
    };
}
async function listForUser(userId, limitParam) {
    if (!userId) {
        throw new errors_1.ServiceError(401, "Authentification requise");
    }
    const limit = Math.min(50, Math.max(1, parseInt(String(limitParam ?? "30"), 10) || 30));
    const docs = await Notification_1.Notification.find({ userId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
    return { items: docs.map((n) => toPublicItem(n)) };
}
async function markAllReadForUser(userId) {
    if (!userId) {
        throw new errors_1.ServiceError(401, "Authentification requise");
    }
    await Notification_1.Notification.updateMany({ userId, read: false }, { read: true });
    return { ok: true };
}
async function markOneReadForUser(userId, id) {
    if (!userId) {
        throw new errors_1.ServiceError(401, "Authentification requise");
    }
    if (!id || !mongoose_1.default.isValidObjectId(id)) {
        throw new errors_1.ServiceError(400, "Identifiant invalide");
    }
    const n = await Notification_1.Notification.findOneAndUpdate({ _id: id, userId }, { read: true }, { new: true }).lean();
    if (!n) {
        throw new errors_1.ServiceError(404, "Notification introuvable");
    }
    return { item: toPublicItem(n) };
}
//# sourceMappingURL=notificationService.js.map