import type { Metadata } from "next";
import { AccountAccess } from "@/components/shop/AccountAccess";
import { AccountForm } from "@/components/shop/AccountForm";
import { getAuthSettings } from "@/lib/shop/config";
import { accountDestination, privateMetadata } from "@/lib/shop/model";

export const metadata: Metadata = { title: "Sign In", ...privateMetadata };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; reset?: string }> }) {
  const { next, reset } = await searchParams;
  const settings = getAuthSettings();

  return (
    <AccountAccess title="Welcome back" available={settings.available} variant="login">
      {settings.emailEnabled && reset === "done" && <p className="auth-message" role="status">Password updated. Sign in with your new password.</p>}
      <AccountForm mode="login" destination={accountDestination(next)} demo={settings.demo} canResetPassword={settings.emailEnabled} />
    </AccountAccess>
  );
}
