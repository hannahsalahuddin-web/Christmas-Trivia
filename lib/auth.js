import crypto from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "admin_session";

export function sessionToken() {
  const pw = process.env.ADMIN_PASSWORD || "";
  return crypto.createHmac("sha256", pw).update("xmas-trivia-admin-v1").digest("hex");
}

export function checkPassword(input) {
  const expected = Buffer.from(process.env.ADMIN_PASSWORD || "");
  const given = Buffer.from(String(input || ""));
  return expected.length > 0 && expected.length === given.length && crypto.timingSafeEqual(expected, given);
}

export async function isAdmin() {
  if (!process.env.ADMIN_PASSWORD) return false;
  const jar = await cookies();
  const got = jar.get(COOKIE)?.value;
  if (!got) return false;
  const exp = Buffer.from(sessionToken());
  const val = Buffer.from(got);
  return exp.length === val.length && crypto.timingSafeEqual(exp, val);
}
