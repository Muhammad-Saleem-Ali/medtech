import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccountAccess } from "@/components/shop/AccountAccess";
import { AccountForm } from "@/components/shop/AccountForm";
import { getAuthSettings } from "@/lib/shop/config";
import { privateMetadata } from "@/lib/shop/model";

export const metadata: Metadata = { title: "Reset Password", ...privateMetadata };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const settings = getAuthSettings();
  if (!settings.emailEnabled) notFound();
  return (
    <AccountAccess title="Reset password" available={settings.available}>
      <AccountForm mode="reset" demo={settings.demo} token={typeof token === "string" && token.length < 256 ? token : undefined} />
    </AccountAccess>
  );
}
