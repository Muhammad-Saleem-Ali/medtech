import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, FilePlus2 } from "lucide-react";
import { adminSession } from "@/lib/admin/session";
import { getAdminBlogPosts } from "@/lib/admin/blog";
import { formatBlogDate } from "@/lib/blog";

export default async function AdminBlogsPage() {
  if (!await adminSession()) redirect("/admintech");
  const posts = await getAdminBlogPosts();
  return <section><header className="admin-heading"><div>
    <Link href="/admintech" className="text-link"><ArrowLeft size={16} aria-hidden="true" /> Administration</Link>
    <h1>Journal articles</h1><p className="shop-note">Create and publish articles for the homepage and journal.</p></div>
    <Link className="button button--primary" href="/admintech/blogs/new"><FilePlus2 size={17} aria-hidden="true" /> Add article</Link></header>
    {posts.length ? <div className="shop-panel admin-table"><table><thead><tr><th>Article</th><th>Topic</th><th>Published</th><th>Status</th><th><span className="sr-only">Edit</span></th></tr></thead>
      <tbody>{posts.map((post) => <tr key={post.slug}><th scope="row">{post.title}</th><td>{post.topic}</td>
        <td>{formatBlogDate(post.publishedAt) || "—"}</td><td>{post.published ? "Published" : "Draft"}</td>
        <td><Link className="text-link" href={`/admintech/blogs/${post.slug}/edit`} aria-label={`Edit ${post.title}`}>Edit</Link></td></tr>)}</tbody>
    </table></div> : <div className="shop-panel"><h2>No articles yet</h2><p className="shop-note">Add an article to start the journal.</p></div>}
  </section>;
}
