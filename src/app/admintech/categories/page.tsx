import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, FolderPlus } from "lucide-react";
import { adminSession } from "@/lib/admin/session";
import { getAdminCategories } from "@/lib/admin/categories";
import { adminSearchTerm } from "@/lib/admin/search";
import { CatalogImage } from "@/components/ui/CatalogImage";
import { NumberPagination } from "@/components/ui/NumberPagination";
import { adminListPageSize, pageCount, paginationHref, parsePage } from "@/lib/pagination";
import { AdminListSearch } from "../AdminListSearch";
import { AdminDeleteButton } from "../AdminDeleteButton";

export default async function AdminCategoriesPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
}) {
  if (!await adminSession()) redirect("/admintech");
  const params = await searchParams;
  const search = adminSearchTerm(params.q);
  const page = parsePage(params.page);
  const { categories, total } = await getAdminCategories(search, page);
  const pages = pageCount(total, adminListPageSize);
  if (page > pages) redirect(paginationHref("/admintech/categories", pages, { query: search }));
  return <section>
    <header className="admin-heading">
      <div><Link href="/admintech" className="text-link"><ArrowLeft size={16} aria-hidden="true" /> Catalog administration</Link>
        <h1>Categories</h1><p className="shop-note">Manage the categories shown throughout the storefront.</p></div>
      <Link className="button button--primary" href="/admintech/categories/new"><FolderPlus size={17} aria-hidden="true" /> Add category</Link>
    </header>
    <AdminListSearch action="/admintech/categories" label="Search categories by name or slug" placeholder="Category name or URL slug" query={search} loadingLabel="Searching categories…">
    <p className="shop-note admin-list-count">{total} {search ? "matching" : "total"} {total === 1 ? "category" : "categories"}</p>
    {categories.length ? <div className="shop-panel admin-table"><table>
      <thead><tr><th>Category</th><th>URL slug</th><th>Products</th><th>Display order</th><th>Status</th><th><span className="sr-only">Edit</span></th></tr></thead>
      <tbody>{categories.map((category) => {
        const image = category.imageMimeType ? `/api/category-images/${encodeURIComponent(category.id)}?v=${category.updatedAt?.getTime() ?? 0}` : category.imagePath;
        return <tr key={category.id}>
          <th scope="row"><span className="admin-category-cell"><span className="admin-category-thumb"><CatalogImage src={image} alt="" width={54} height={44} compact /></span>{category.name}</span></th>
          <td>{category.id}</td><td>{category._count.products}</td><td>{category.position}</td>
          <td>{category.active ? "Published" : "Draft"}</td>
          <td><div className="admin-row-actions"><Link className="text-link" href={`/admintech/categories/${category.id}/edit`} aria-label={`Edit ${category.name}`}>Edit</Link>
            <AdminDeleteButton kind="category" id={category.id} name={category.name} relatedCount={category._count.products} /></div></td>
        </tr>;
      })}</tbody>
    </table></div> : <div className="shop-panel"><h2>{search ? "No categories found" : "No categories yet"}</h2><p className="shop-note">{search ? "Try another name or slug." : "Add a category to organize the storefront."}</p></div>}
    <NumberPagination pathname="/admintech/categories" page={page} pages={pages} label="Category pages" query={search} />
    </AdminListSearch>
  </section>;
}
