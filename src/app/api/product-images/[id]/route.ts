import { getDatabase } from "@/lib/db";
import { publishedProduct } from "@/lib/catalog";
import { orderIdPattern } from "@/lib/shop/model";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!process.env.DATABASE_URL || !orderIdPattern.test(id)) return new Response(null, { status: 404 });

  const image = await getDatabase().productImage.findFirst({
    where: { id, product: publishedProduct },
    select: { url: true, content: true, mimeType: true },
  });
  if (!image) return new Response(null, { status: 404 });
  if (image.url) return Response.redirect(image.url, 302);
  if (!image.content || !image.mimeType) return new Response(null, { status: 404 });

  return new Response(Buffer.from(image.content), { headers: {
    "Content-Type": image.mimeType,
    "Cache-Control": "public, no-cache",
    "X-Content-Type-Options": "nosniff",
  } });
}
