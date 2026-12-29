import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthSettings } from "./config";
import { getShopAuth } from "./auth";
import { retryDatabaseRead } from "@/lib/db-read-retry";

export async function getShopSession() {
  if (!getAuthSettings().available) return null;
  const requestHeaders = await headers();
  return retryDatabaseRead(() => getShopAuth().api.getSession({ headers: requestHeaders }));
}

export async function requireShopSession(destination: string) {
  const session = await getShopSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(destination)}`);
  return session;
}
