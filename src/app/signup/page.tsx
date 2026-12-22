import type { Metadata } from "next";
import { AccountAccess } from "@/components/shop/AccountAccess";
import { AccountForm } from "@/components/shop/AccountForm";
import { getAuthSettings } from "@/lib/shop/config";
import { accountDestination, privateMetadata } from "@/lib/shop/model";

export const metadata: Metadata = { title: "Create an Account", ...privateMetadata };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const settings = getAuthSettings();
  const { next } = await searchParams;

  return (
    <AccountAccess title="Create an account" available={settings.available}>
      <AccountForm mode="signup" destination={accountDestination(next)} demo={settings.demo} />
    </AccountAccess>
  );
}
