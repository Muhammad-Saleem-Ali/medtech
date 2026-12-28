import { adminSession } from "@/lib/admin/session";
import { getDatabase } from "@/lib/db";
import { orderIdPattern } from "@/lib/shop/model";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!orderIdPattern.test(id) || !await adminSession()) return new Response(null, { status: 404 });

  const photo = await getDatabase().productImage.findFirst({
    where: { id, product: { managed: true } }, select: { url: true, content: true, mimeType: true },
  });
  if (!photo) return new Response(null, { status: 404 });
  if (photo.url) return Response.redirect(photo.url, 302);
  if (!photo.content || !photo.mimeType) return new Response(null, { status: 404 });

  return new Response(Buffer.from(photo.content), { headers: {
    "Content-Type": photo.mimeType,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  } });
}
