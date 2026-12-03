import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "sazzad_admin_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function signature(expiresAt: string, secret: string) {
  return createHmac("sha256", secret).update(expiresAt).digest("base64url");
}

export function createAdminSession() {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) throw new Error("ADMIN_PASSWORD is not configured.");
  const expiresAt = String(Date.now() + SESSION_SECONDS * 1000);
  return { value: `${expiresAt}.${signature(expiresAt, secret)}`, maxAge: SESSION_SECONDS };
}

export function verifyAdminSession(value?: string | null) {
  const secret = process.env.ADMIN_PASSWORD;
  if (!value || !secret) return false;
  const [expiresAt, suppliedSignature] = value.split(".");
  if (!expiresAt || !suppliedSignature || Number(expiresAt) <= Date.now()) return false;
  const expected = Buffer.from(signature(expiresAt, secret));
  const supplied = Buffer.from(suppliedSignature);
  return expected.length === supplied.length && timingSafeEqual(expected, supplied);
}

export function hasAdminSession() {
  return verifyAdminSession(cookies().get(ADMIN_COOKIE)?.value);
}

export function requireAdmin() {
  if (!hasAdminSession()) throw new Error("Unauthorized");
}

export function passwordMatches(provided: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
