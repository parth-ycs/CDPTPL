import "server-only";

import crypto from "node:crypto";
import { cookies, headers } from "next/headers";

const COOKIE_NAME = "cd_vid";
const SALT = process.env.SESSION_SECRET ?? "chemdist-blog-visitor-salt";

function sha256(value: string): string {
  return crypto.createHash("sha256").update(`${SALT}:${value}`).digest("hex");
}

export async function getVisitorIdentity(): Promise<{
  fingerprints: string[];
  primaryFingerprint: string;
  newCookieId?: string;
}> {
  const hdrs = await headers();
  const cookieStore = await cookies();

  const forwarded = hdrs.get("x-forwarded-for");
  const rawIp =
    forwarded?.split(",")[0]?.trim() ||
    hdrs.get("x-real-ip")?.trim() ||
    "unknown-ip";

  const ipHash = `ip:${sha256(rawIp)}`;

  let cookieId = cookieStore.get(COOKIE_NAME)?.value;
  let newCookieId: string | undefined;

  if (!cookieId) {
    cookieId = crypto.randomUUID();
    newCookieId = cookieId;
  }

  const cookieHash = `ck:${sha256(cookieId)}`;

  return {
    fingerprints: [ipHash, cookieHash],
    primaryFingerprint: ipHash,
    newCookieId,
  };
}

export function attachVisitorCookie(
  response: Response,
  cookieId?: string,
): void {
  if (!cookieId) return;
  const isProd = process.env.NODE_ENV === "production";
  const parts = [
    `${COOKIE_NAME}=${cookieId}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${60 * 60 * 24 * 365}`,
    ...(isProd ? ["Secure"] : []),
  ];
  response.headers.append("Set-Cookie", parts.join("; "));
}