import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, FolderPlus } from "lucide-react";
import { adminSession } from "@/lib/admin/session";
import { getAdminCategories } from "@/lib/admin/categories";
import { CatalogImage } from "@/components/ui/CatalogImage";

export default async function AdminCategoriesPage() {
  if (!await adminSession()) redirect("/admintech");
  const categories = await getAdminCategories();
  return <section>
    <header className="admin-heading">
      <div><Link href="/admintech" className="text-link"><ArrowLeft size={16} aria-hidden="true" /> Catalog administration</Link>
        <h1>Categories</h1><p className="shop-note">Manage the categories shown throughout the storefront.</p></div>
      <Link className="button button--primary" href="/admintech/categories/new"><FolderPlus size={17} aria-hidden="true" /> Add category</Link>
    </header>
    {categories.length ? <div className="shop-panel admin-table"><table>
      <thead><tr><th>Category</th><th>URL slug</th><th>Products</th><th>Display order</th><th>Status</th><th><span className="sr-only">Edit</span></th></tr></thead>
      <tbody>{categories.map((category) => {
        const image = category.imageMimeType ? `/api/category-images/${encodeURIComponent(category.id)}?v=${category.updatedAt?.getTime() ?? 0}` : category.imagePath;
        return <tr key={category.id}>
          <th scope="row"><span className="admin-category-cell"><span className="admin-category-thumb"><CatalogImage src={image} alt="" width={54} height={44} compact /></span>{category.name}</span></th>
          <td>{category.id}</td><td>{category._count.products}</td><td>{category.position}</td>
          <td>{category.active ? "Published" : "Draft"}</td>
          <td><Link className="text-link" href={`/admintech/categories/${category.id}/edit`} aria-label={`Edit ${category.name}`}>Edit</Link></td>
        </tr>;
      })}</tbody>
    </table></div> : <div className="shop-panel"><h2>No categories yet</h2><p className="shop-note">Add a category to organize the storefront.</p></div>}
  </section>;
}
