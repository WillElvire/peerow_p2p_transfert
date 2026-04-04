import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { signUserToken } from "../lib/jwt";
import { ServiceError } from "./errors";

export function toPublicUser(u: { _id: unknown; email: string; name: string }) {
  return { id: String(u._id), email: u.email, name: u.name };
}

type RegisterBody = {
  email?: unknown;
  password?: unknown;
  name?: unknown;
};

export async function register(body: RegisterBody) {
  if (body == null || typeof body !== "object") {
    throw new ServiceError(400, "Corps JSON attendu (email, password, name)");
  }
  const { email, password, name } = body;
  if (typeof email !== "string" || !email.trim()) {
    throw new ServiceError(400, "Email requis");
  }
  if (typeof password !== "string" || password.length < 8) {
    throw new ServiceError(400, "Mot de passe : au moins 8 caractères");
  }
  const local = email.trim().split("@")[0] ?? "";
  const displayName =
    typeof name === "string" && name.trim()
      ? name.trim()
      : local || "Utilisateur";
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    email: email.trim().toLowerCase(),
    passwordHash,
    name: displayName,
  });
  let token: string;
  try {
    token = signUserToken(String(user._id));
  } catch {
    throw new ServiceError(
      500,
      "Configuration JWT invalide (secret manquant ou refusé).",
    );
  }
  return { token, user: toPublicUser(user) };
}

type LoginBody = { email?: unknown; password?: unknown };

export async function login(body: LoginBody) {
  const { email, password } = body;
  if (typeof email !== "string" || typeof password !== "string") {
    throw new ServiceError(400, "Email et mot de passe requis");
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) {
    throw new ServiceError(401, "Identifiants incorrects");
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    throw new ServiceError(401, "Identifiants incorrects");
  }
  let token: string;
  try {
    token = signUserToken(String(user._id));
  } catch {
    throw new ServiceError(
      500,
      "Configuration JWT invalide (secret manquant ou refusé).",
    );
  }
  return { token, user: toPublicUser(user) };
}

export async function getMe(userId: string | undefined) {
  if (!userId) {
    throw new ServiceError(401, "Authentification requise");
  }
  const user = await User.findById(userId).lean();
  if (!user) {
    throw new ServiceError(404, "Utilisateur introuvable");
  }
  return { user: toPublicUser(user) };
}

export async function updateMe(
  userId: string | undefined,
  body: { name?: unknown },
) {
  if (!userId) {
    throw new ServiceError(401, "Authentification requise");
  }
  const { name } = body;
  if (typeof name !== "string" || !name.trim()) {
    throw new ServiceError(400, "Nom requis");
  }
  const user = await User.findByIdAndUpdate(
    userId,
    { name: name.trim() },
    { new: true },
  ).lean();
  if (!user) {
    throw new ServiceError(404, "Utilisateur introuvable");
  }
  return { user: toPublicUser(user) };
}
