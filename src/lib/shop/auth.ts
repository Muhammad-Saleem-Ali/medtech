import { appendFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { after } from "next/server";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { getDatabase } from "@/lib/db";
import { getAuthAllowedHosts, getAuthSettings } from "./config";
import { maxPasswordLength, minPasswordLength } from "./model";

async function sendAuthEmail(to: string, subject: string, text: string, demoMailPath?: string) {
  if (demoMailPath) {
    await mkdir(dirname(demoMailPath), { recursive: true, mode: 0o700 });
    await appendFile(demoMailPath, JSON.stringify({ to, subject, text }) + "\n", { mode: 0o600 });
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${process.env.RESEND_API_KEY}` },
    body: JSON.stringify({ to: [to], from: process.env.AUTH_FROM_EMAIL, subject, text }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error(`Account email request failed (HTTP ${response.status})`);
}

function makeAuth() {
  const settings = getAuthSettings();
  if (!settings.available) throw new Error("Account settings are incomplete.");

  const demoMailPath = settings.demoMailPath
    ? resolve(/* turbopackIgnore: true */ settings.demoMailPath)
    : undefined;
  const requireEmailVerification = settings.emailEnabled && !settings.demo;
  return betterAuth({
    appName: "Vetora",
    baseURL: {
      allowedHosts: getAuthAllowedHosts(),
      protocol: process.env.NODE_ENV === "development" ? "auto" : "https",
    },
    database: prismaAdapter(getDatabase(), { provider: "postgresql", transaction: true }),
    secret: settings.secret,
    disabledPaths: settings.emailEnabled ? undefined : [
      "/request-password-reset", "/reset-password", "/send-verification-email", "/verify-email",
    ],
    emailAndPassword: {
      enabled: true,
      minPasswordLength,
      maxPasswordLength,
      requireEmailVerification,
      resetPasswordTokenExpiresIn: 30 * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: settings.emailEnabled ? ({ user, url }) => sendAuthEmail(
        user.email, "Reset your Vetora password",
        `Use this link within 30 minutes to choose a new password:\n\n${url}\n\nIf you didn’t request this, you can ignore this email.`,
        demoMailPath,
      ) : undefined,
    },
    emailVerification: requireEmailVerification ? {
      sendOnSignIn: true,
      sendVerificationEmail: ({ user, url }) => sendAuthEmail(
        user.email, "Verify your Vetora email address",
        `Verify your email address to finish setting up your Vetora account:\n\n${url}`,
        demoMailPath,
      ),
    } : undefined,
    rateLimit: { enabled: !settings.demo, storage: "database" },
    advanced: { backgroundTasks: { handler: (task) => after(() => task) } },
  });
}

let auth: ReturnType<typeof makeAuth> | undefined;

export function getShopAuth() {
  return auth ??= makeAuth();
}
