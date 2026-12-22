import { getDatabase } from "@/lib/db";
import { parseInquiry, validateInquiry } from "@/lib/inquiries";
import { readJsonBody } from "@/lib/request-json";

export const runtime = "nodejs";

const maxBodyBytes = 24 * 1024;

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type")?.split(";")[0];
  if (contentType !== "application/json") {
    return Response.json({ error: "Use the contact form to submit an inquiry." }, { status: 415 });
  }

  let body: unknown;
  try {
    body = await readJsonBody(request, maxBodyBytes);
  } catch (error) {
    const tooLarge = error instanceof RangeError;
    return Response.json({ error: tooLarge ? "The inquiry is too long." : "The inquiry could not be read." }, { status: tooLarge ? 413 : 400 });
  }

  const { website, ...fields } = parseInquiry(body);
  if (website) return Response.json({ ok: true });
  const errors = validateInquiry({ ...fields, website });
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 422 });

  const webhook = process.env.INQUIRY_WEBHOOK_URL;
  let saved;
  try {
    saved = await getDatabase().inquiry.create({
      data: { ...fields, delivery: webhook ? "PENDING" : null },
      select: { id: true, receivedAt: true },
    });
  } catch {
    console.error("Inquiry could not be saved.");
    return Response.json({ error: "Your inquiry could not be received. Please try again." }, { status: 503 });
  }

  if (webhook) {
    let delivered = false;
    try {
      const token = process.env.INQUIRY_WEBHOOK_TOKEN;
      const response = await fetch(webhook, {
        method: "POST",
        redirect: "error",
        headers: {
          "content-type": "application/json",
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ ...saved, ...fields }),
        signal: AbortSignal.timeout(8000),
      });
      delivered = response.ok;
    } catch {
      console.error("Inquiry webhook request failed.");
    }
    try {
      await getDatabase().inquiry.update({ where: { id: saved.id }, data: { delivery: delivered ? "DELIVERED" : "FAILED" } });
    } catch {
      console.error("Inquiry delivery status could not be saved.");
    }
  }

  return Response.json({ ok: true }, { status: 201 });
}
