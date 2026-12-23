import { getDatabase } from "@/lib/db";
import { adminSession } from "@/lib/admin/session";
import { productSlugPattern } from "@/lib/shop/model";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!process.env.DATABASE_URL || id.length > 100 || !productSlugPattern.test(id)) return new Response(null, { status: 404 });

  const category = await getDatabase().category.findUnique({
    where: { id }, select: { active: true, imageContent: true, imageMimeType: true },
  });
  if (!category?.imageContent || !category.imageMimeType) return new Response(null, { status: 404 });
  if (!category.active && !await adminSession()) return new Response(null, { status: 404 });

  return new Response(Buffer.from(category.imageContent), { headers: {
    "Content-Type": category.imageMimeType,
    "Cache-Control": category.active ? "public, no-cache" : "private, no-store",
    "X-Content-Type-Options": "nosniff",
  } });
}
