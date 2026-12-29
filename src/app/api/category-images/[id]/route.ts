import { getDatabase } from "@/lib/db";
import { adminSession } from "@/lib/admin/session";
import { productSlugPattern } from "@/lib/shop/model";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!process.env.DATABASE_URL || id.length > 100 || !productSlugPattern.test(id)) return new Response(null, { status: 404 });

  const category = await getDatabase().category.findUnique({
    where: { id }, select: { active: true, imagePath: true, imageMimeType: true },
  });
  if (!category || (!category.imagePath && !category.imageMimeType)) return new Response(null, { status: 404 });
  if (!category.active && !await adminSession()) return new Response(null, { status: 404 });
  if (category.imagePath) return Response.redirect(category.imagePath, 302);
  const legacy = await getDatabase().category.findUnique({ where: { id }, select: { imageContent: true, imageMimeType: true } });
  if (!legacy?.imageContent || !legacy.imageMimeType) return new Response(null, { status: 404 });

  return new Response(Buffer.from(legacy.imageContent), { headers: {
    "Content-Type": legacy.imageMimeType,
    "Cache-Control": category.active ? "public, no-cache" : "private, no-store",
    "X-Content-Type-Options": "nosniff",
  } });
}
