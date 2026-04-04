import mongoose from "mongoose";
import { Notification } from "../models/Notification";
import { ServiceError } from "./errors";

function toPublicItem(n: {
  _id: unknown;
  title: string;
  body: string;
  read: boolean;
  kind: string;
  createdAt: Date;
}) {
  return {
    id: String(n._id),
    title: n.title,
    body: n.body,
    read: n.read,
    kind: n.kind,
    createdAt: n.createdAt.toISOString(),
  };
}

export async function listForUser(
  userId: string | undefined,
  limitParam?: string,
) {
  if (!userId) {
    throw new ServiceError(401, "Authentification requise");
  }
  const limit = Math.min(
    50,
    Math.max(1, parseInt(String(limitParam ?? "30"), 10) || 30),
  );
  const docs = await Notification.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  return { items: docs.map((n) => toPublicItem(n)) };
}

export async function markAllReadForUser(userId: string | undefined) {
  if (!userId) {
    throw new ServiceError(401, "Authentification requise");
  }
  await Notification.updateMany({ userId, read: false }, { read: true });
  return { ok: true as const };
}

export async function markOneReadForUser(
  userId: string | undefined,
  id: string | undefined,
) {
  if (!userId) {
    throw new ServiceError(401, "Authentification requise");
  }
  if (!id || !mongoose.isValidObjectId(id)) {
    throw new ServiceError(400, "Identifiant invalide");
  }
  const n = await Notification.findOneAndUpdate(
    { _id: id, userId },
    { read: true },
    { new: true },
  ).lean();
  if (!n) {
    throw new ServiceError(404, "Notification introuvable");
  }
  return { item: toPublicItem(n) };
}
