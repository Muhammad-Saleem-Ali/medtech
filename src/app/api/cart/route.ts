import { type NextRequest, NextResponse } from "next/server";
import { readJsonBody } from "@/lib/request-json";
import { cartCookie, cartIdFromCookie, cartLifetimeSeconds, changeCart, parseCartChange, readCart } from "@/lib/shop/cart";
import { getAuthSettings } from "@/lib/shop/config";

export const runtime = "nodejs";

const headers = { "Cache-Control": "private, no-store" };

function unavailable() {
  return NextResponse.json({ error: "Your cart is temporarily unavailable." }, { status: 503, headers });
}

function requestCartId(request: NextRequest) {
  return cartIdFromCookie(request.cookies.get(cartCookie)?.value);
}

export async function GET(request: NextRequest) {
  if (!process.env.DATABASE_URL) return unavailable();
  try {
    return NextResponse.json({ lines: await readCart(requestCartId(request)) }, { headers });
  } catch {
    console.error("Cart could not be read.");
    return unavailable();
  }
}

export async function POST(request: NextRequest) {
  if (!process.env.DATABASE_URL) return unavailable();
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return NextResponse.json({ error: "Expected JSON." }, { status: 415, headers });
  }

  let change;
  try {
    change = parseCartChange(await readJsonBody(request, 24 * 1024));
  } catch (error) {
    return NextResponse.json({ error: "Invalid cart request." }, { status: error instanceof RangeError ? 413 : 400, headers });
  }
  if (!change) return NextResponse.json({ error: "Invalid cart change." }, { status: 422, headers });

  try {
    const { id, status, lines } = await changeCart(requestCartId(request), change);
    const response = NextResponse.json({ status, lines }, { headers });
    response.cookies.set(cartCookie, id, {
      httpOnly: true, secure: request.nextUrl.protocol === "https:" || getAuthSettings().origin?.startsWith("https:"),
      sameSite: "lax", path: "/", maxAge: cartLifetimeSeconds,
    });
    return response;
  } catch {
    console.error("Cart change could not be saved.");
    return unavailable();
  }
}
