import { notFound, redirect } from "next/navigation";
import { adminSession } from "@/lib/admin/session";
import { getAdminBlogPost } from "@/lib/admin/blog";
import { blogCoverImage } from "@/lib/blog";
import { BlogEditor } from "../../BlogEditor";

export default async function EditBlogPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!await adminSession()) redirect("/admintech");
  const { slug } = await params;
  const post = await getAdminBlogPost(slug);
  if (!post) notFound();
  return <BlogEditor post={{ ...post, coverImage: blogCoverImage(post), revision: post.updatedAt.toISOString() }} />;
}
