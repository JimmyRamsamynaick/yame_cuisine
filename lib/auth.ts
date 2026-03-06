import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";

const JWT_COOKIE = "atelier_admin";
const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "secret");

export async function signAdminJwt(payload: { id: number; email: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}

export async function verifyAdminJwt(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as { id: number; email: string };
  } catch {
    return null;
  }
}

export function adminCookieName() {
  return JWT_COOKIE;
}

export async function hashPassword(password: string) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}
