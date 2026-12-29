import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, FilePlus2 } from "lucide-react";
import { adminSession } from "@/lib/admin/session";
import { getAdminBlogPosts } from "@/lib/admin/blog";
import { adminSearchTerm } from "@/lib/admin/search";
import { formatBlogDate } from "@/lib/blog";
import { NumberPagination } from "@/components/ui/NumberPagination";
import { adminListPageSize, pageCount, paginationHref, parsePage } from "@/lib/pagination";
import { AdminListSearch } from "../AdminListSearch";
import { AdminDeleteButton } from "../AdminDeleteButton";

export default async function AdminBlogsPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
}) {
  if (!await adminSession()) redirect("/admintech");
  const params = await searchParams;
  const search = adminSearchTerm(params.q);
  const page = parsePage(params.page);
  const { posts, total } = await getAdminBlogPosts(search, page);
  const pages = pageCount(total, adminListPageSize);
  if (page > pages) redirect(paginationHref("/admintech/blogs", pages, { query: search }));
  return <section><header className="admin-heading"><div>
    <Link href="/admintech" className="text-link"><ArrowLeft size={16} aria-hidden="true" /> Administration</Link>
    <h1>Journal articles</h1><p className="shop-note">Create and publish articles for the homepage and journal.</p></div>
    <Link className="button button--primary" href="/admintech/blogs/new"><FilePlus2 size={17} aria-hidden="true" /> Add article</Link></header>
    <AdminListSearch action="/admintech/blogs" label="Search articles by title or slug" placeholder="Article title or URL slug" query={search} loadingLabel="Searching articles…">
    <p className="shop-note admin-list-count">{total} {search ? "matching" : "total"} {total === 1 ? "article" : "articles"}</p>
    {posts.length ? <div className="shop-panel admin-table"><table><thead><tr><th>Article</th><th>Topic</th><th>Published</th><th>Status</th><th><span className="sr-only">Edit</span></th></tr></thead>
      <tbody>{posts.map((post) => <tr key={post.slug}><th scope="row">{post.title}<span className="admin-list-slug">{post.slug}</span></th><td>{post.topic}</td>
        <td>{formatBlogDate(post.publishedAt) || "—"}</td><td>{post.published ? "Published" : "Draft"}</td>
        <td><div className="admin-row-actions"><Link className="text-link" href={`/admintech/blogs/${post.slug}/edit`} aria-label={`Edit ${post.title}`}>Edit</Link>
          <AdminDeleteButton kind="article" id={post.slug} name={post.title} /></div></td></tr>)}</tbody>
    </table></div> : <div className="shop-panel"><h2>{search ? "No articles found" : "No articles yet"}</h2><p className="shop-note">{search ? "Try another title or slug." : "Add an article to start the journal."}</p></div>}
    <NumberPagination pathname="/admintech/blogs" page={page} pages={pages} label="Article pages" query={search} />
    </AdminListSearch>
  </section>;
}
