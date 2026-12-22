import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthSettings } from "./config";
import { getShopAuth } from "./auth";

export async function getShopSession() {
  if (!getAuthSettings().available) return null;
  return getShopAuth().api.getSession({ headers: await headers() });
}

export async function requireShopSession(destination: string) {
  const session = await getShopSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(destination)}`);
  return session;
}
