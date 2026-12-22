import { toNextJsHandler } from "better-auth/next-js";
import { getAuthSettings } from "@/lib/shop/config";
import { getShopAuth } from "@/lib/shop/auth";

export const runtime = "nodejs";

async function handle(request: Request) {
  if (!getAuthSettings().available) return Response.json({ message: "Accounts are unavailable." }, { status: 503 });
  const { GET, POST } = toNextJsHandler(getShopAuth());
  return request.method === "GET" ? GET(request) : POST(request);
}

export { handle as GET, handle as POST };
