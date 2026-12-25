import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "gyg_admin";
const SESSION_SECONDS = 60 * 60 * 8;

export const isAdminConfigured = () => Boolean(process.env.ADMIN_PASSWORD);

function sign(value: string) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error("ADMIN_PASSWORD is not set");
  return createHmac("sha256", password).update(value).digest();
}

/** Compares via HMAC so the lengths always match. */
export const isCorrectPassword = (attempt: string) =>
  isAdminConfigured() &&
  timingSafeEqual(sign(`password:${attempt}`), sign(`password:${process.env.ADMIN_PASSWORD}`));

export async function startSession() {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(`session:${expires}`).toString("hex")}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  if (!isAdminConfigured()) return false;
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!expires || !signature || !(Number(expires) > Date.now())) return false;
  const given = Buffer.from(signature, "hex");
  const expected = sign(`session:${expires}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
