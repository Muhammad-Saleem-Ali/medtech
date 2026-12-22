import type { Metadata } from "next";
import { AccountAccess } from "@/components/shop/AccountAccess";
import { AccountForm } from "@/components/shop/AccountForm";
import { getAuthSettings } from "@/lib/shop/config";
import { privateMetadata } from "@/lib/shop/model";

export const metadata: Metadata = { title: "Forgot Password", ...privateMetadata };

export default function ForgotPasswordPage() {
  const settings = getAuthSettings();
  return (
    <AccountAccess title="Forgot password?" available={settings.available}>
      <AccountForm mode="forgot" demo={settings.demo} />
    </AccountAccess>
  );
}
