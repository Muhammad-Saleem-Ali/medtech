import Link from "next/link";
import { ClipboardList, FileText, FolderPlus, LogOut, PackagePlus } from "lucide-react";
import { adminConfigured, adminSession } from "@/lib/admin/session";
import { getDatabase } from "@/lib/db";
import { formatMoney } from "@/lib/shop/model";
import { AdminLogin } from "./AdminLogin";
import { adminLogout } from "./actions";

export default async function AdminPage() {
  if (!await adminSession()) {
    return (
      <section className="shop-panel admin-login">
        <h1>Admin sign-in</h1>
        {adminConfigured() ? <AdminLogin /> : <p>Admin sign-in is unavailable.</p>}
      </section>
    );
  }

  const products = await getDatabase().product.findMany({
    where: { managed: true, parentSlug: null },
    orderBy: [{ position: "asc" }, { name: "asc" }],
    select: { slug: true, name: true, sku: true, unitCents: true, hasVariants: true, active: true, hotSelling: true, category: { select: { name: true } } },
  });

  return (
    <section>
      <header className="admin-heading">
        <div>
          <h1>Store administration</h1>
          <p className="shop-note">Create, edit, and publish products, categories, and journal articles.</p>
        </div>
        <div className="admin-buttons">
          <Link className="button button--primary" href="/admintech/products/new"><PackagePlus size={17} aria-hidden="true" /> Add product</Link>
          <Link className="button button--outline" href="/admintech/categories"><FolderPlus size={17} aria-hidden="true" /> Manage categories</Link>
          <Link className="button button--outline" href="/admintech/blogs"><FileText size={17} aria-hidden="true" /> Manage articles</Link>
          <Link className="button button--outline" href="/admintech/orders"><ClipboardList size={17} aria-hidden="true" /> Orders</Link>
          <form action={adminLogout}><button className="button button--outline" type="submit"><LogOut size={17} aria-hidden="true" /> Sign out</button></form>
        </div>
      </header>
      {products.length ? (
        <div className="shop-panel admin-table">
          <table>
            <thead><tr><th>Product</th><th>SKU</th><th>Category</th><th>Price</th><th>Status</th><th>Hot selling</th><th><span className="sr-only">Edit</span></th></tr></thead>
            <tbody>{products.map((product) => (
              <tr key={product.slug}>
                <th scope="row">{product.name}</th><td>{product.sku}</td><td>{product.category.name}</td>
                <td>{product.hasVariants ? "By variant" : product.unitCents ? formatMoney(product.unitCents) : "Inquiry only"}</td>
                <td>{product.active ? "Published" : "Draft"}</td>
                <td>{product.hotSelling ? "Yes" : "—"}</td>
                <td><Link className="text-link" href={`/admintech/products/${product.slug}/edit`} aria-label={`Edit ${product.name}`}>Edit</Link></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <div className="shop-panel"><h2>No products yet</h2><p className="shop-note">Published products will appear in the storefront.</p></div>}
    </section>
  );
}
