import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { getDatabase } from "@/lib/db";

const sessionCookie = "vetora-admin";
const sessionSeconds = 8 * 60 * 60;
const attemptWindowMs = 5 * 60 * 1000;

function credentials() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const minimum = process.env.NODE_ENV === "production" ? 12 : 1;
  if (process.env.DATABASE_URL && email && password && password.length >= minimum) return { email, password };
}

export function adminConfigured() {
  return !!credentials();
}

function tokenHash(token: string, admin: NonNullable<ReturnType<typeof credentials>>) {
  return createHmac("sha256", admin.password).update(`${admin.email}:${token}`).digest("hex");
}

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

async function allowAttempt() {
  const request = await headers();
  const ip = process.env.VERCEL ? request.get("x-vercel-forwarded-for")?.split(",", 1)[0]?.trim() : undefined;
  const key = `admin-login:${digest(ip || "default").toString("hex")}`;
  const now = BigInt(Date.now());
  const start = now - BigInt(attemptWindowMs);
  const [attempt] = await getDatabase().$queryRaw<{ count: number }[]>`
    INSERT INTO "rateLimit" ("id", "key", "count", "lastRequest") VALUES (${key}, ${key}, 1, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "rateLimit"."lastRequest" <= ${start} THEN 1 ELSE LEAST("rateLimit"."count" + 1, 100) END,
      "lastRequest" = CASE WHEN "rateLimit"."lastRequest" <= ${start} THEN ${now} ELSE "rateLimit"."lastRequest" END
    RETURNING "count"
  `;
  return attempt.count <= 10;
}

export async function adminSession() {
  const admin = credentials();
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!admin || !token || !/^[a-f0-9]{64}$/.test(token)) return null;
  return getDatabase().adminSession.findFirst({
    where: { tokenHash: tokenHash(token, admin), expiresAt: { gt: new Date() } }, select: { tokenHash: true },
  });
}

export async function signInAdmin(email: string, password: string) {
  const admin = credentials();
  if (!admin) return "Admin sign-in is unavailable.";
  if (!await allowAttempt()) return "Too many sign-in attempts. Try again in a few minutes.";

  const passwordMatches = timingSafeEqual(digest(password), digest(admin.password));
  if (email.trim().toLowerCase() !== admin.email || !passwordMatches) return "Email or password is incorrect.";

  const token = randomBytes(32).toString("hex");
  const now = new Date();
  await getDatabase().$transaction([
    getDatabase().adminSession.deleteMany({ where: { expiresAt: { lte: now } } }),
    getDatabase().adminSession.create({ data: {
      tokenHash: tokenHash(token, admin), expiresAt: new Date(now.getTime() + sessionSeconds * 1000),
    } }),
  ]);
  (await cookies()).set(sessionCookie, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/admintech", maxAge: sessionSeconds,
  });
}

export async function signOutAdmin() {
  const session = await adminSession();
  if (session) await getDatabase().adminSession.deleteMany({ where: session });
  (await cookies()).set(sessionCookie, "", { path: "/admintech", maxAge: 0 });
}
