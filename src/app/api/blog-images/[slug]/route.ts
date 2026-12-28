import { getDatabase } from "@/lib/db";
import { adminSession } from "@/lib/admin/session";
import { productSlugPattern } from "@/lib/shop/model";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!process.env.DATABASE_URL || slug.length > 120 || !productSlugPattern.test(slug)) return new Response(null, { status: 404 });
  const post = await getDatabase().blogPost.findUnique({
    where: { slug }, select: { published: true, coverImageContent: true, coverImageMimeType: true },
  });
  if (!post?.coverImageContent || !post.coverImageMimeType) return new Response(null, { status: 404 });
  if (!post.published && !await adminSession()) return new Response(null, { status: 404 });
  return new Response(Buffer.from(post.coverImageContent), { headers: {
    "Content-Type": post.coverImageMimeType,
    "Cache-Control": post.published ? "public, no-cache" : "private, no-store",
    "X-Content-Type-Options": "nosniff",
  } });
}
