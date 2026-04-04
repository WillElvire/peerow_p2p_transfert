import jwt from "jsonwebtoken";

function secret(): string {
  const fromEnv = process.env.JWT_SECRET;
  if (typeof fromEnv === "string" && fromEnv.trim().length > 0) {
    return fromEnv.trim();
  }
  return "peerow-dev-secret-change-me";
}

export function signUserToken(userId: string): string {
  return jwt.sign({ sub: userId }, secret(), { expiresIn: "7d" });
}

export function verifyUserToken(token: string): { sub: string } {
  const payload = jwt.verify(token, secret());
  if (
    typeof payload === "object" &&
    payload !== null &&
    "sub" in payload &&
    typeof (payload as { sub: unknown }).sub === "string"
  ) {
    return { sub: (payload as { sub: string }).sub };
  }
  throw new Error("Invalid token payload");
}
