import Link from "next/link";
import { redirect } from "next/navigation";
import { ClipboardList, FileText, FolderPlus, LogOut, PackagePlus } from "lucide-react";
import { adminConfigured, adminSession } from "@/lib/admin/session";
import { adminSearchTerm } from "@/lib/admin/search";
import { getDatabase } from "@/lib/db";
import { formatMoney } from "@/lib/shop/model";
import { NumberPagination } from "@/components/ui/NumberPagination";
import { adminListPageSize, pageCount, paginationHref, parsePage } from "@/lib/pagination";
import { AdminListSearch } from "./AdminListSearch";
import { AdminDeleteButton } from "./AdminDeleteButton";
import { AdminLogin } from "./AdminLogin";
import { adminLogout } from "./actions";

export default async function AdminPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
}) {
  if (!await adminSession()) {
    return (
      <section className="shop-panel admin-login">
        <h1>Admin sign-in</h1>
        {adminConfigured() ? <AdminLogin /> : <p>Admin sign-in is unavailable.</p>}
      </section>
    );
  }

  const params = await searchParams;
  const search = adminSearchTerm(params.q);
  const page = parsePage(params.page);
  const where = { managed: true, parentSlug: null, ...(search ? { OR: [
      { name: { contains: search, mode: "insensitive" as const } },
      { slug: { contains: search, mode: "insensitive" as const } },
      { sku: { contains: search, mode: "insensitive" as const } },
      { variants: { some: { active: true, OR: [
        { name: { contains: search, mode: "insensitive" as const } },
        { slug: { contains: search, mode: "insensitive" as const } },
        { sku: { contains: search, mode: "insensitive" as const } },
      ] } } },
    ] } : {}) };
  const db = getDatabase();
  const [total, products] = await Promise.all([db.product.count({ where }), db.product.findMany({
    where,
    orderBy: [{ position: "asc" }, { name: "asc" }, { slug: "asc" }],
    skip: (page - 1) * adminListPageSize,
    take: adminListPageSize,
    select: { slug: true, name: true, sku: true, unitCents: true, hasVariants: true, active: true, hotSelling: true,
      category: { select: { name: true } },
      variants: { where: { active: true }, select: { slug: true, name: true, sku: true } } },
  })]);
  const pages = pageCount(total, adminListPageSize);
  if (page > pages) redirect(paginationHref("/admintech", pages, { query: search }));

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
      <AdminListSearch action="/admintech" label="Search products by name, slug, or SKU" placeholder="Product or variant name, slug, or SKU" query={search} loadingLabel="Searching products…">
      <p className="shop-note admin-list-count">{total} {search ? "matching" : "total"} {total === 1 ? "product" : "products"}</p>
      {products.length ? (
        <div className="shop-panel admin-table">
          <table>
            <thead><tr><th>Product</th><th>SKU</th><th>Category</th><th>Price</th><th>Status</th><th>Hot selling</th><th><span className="sr-only">Edit</span></th></tr></thead>
            <tbody>{products.map((product) => {
              const matchedVariant = search && product.variants.find((variant) =>
                [variant.name, variant.slug, variant.sku ?? ""].some((value) => value.toLowerCase().includes(search.toLowerCase())));
              return <tr key={product.slug}>
                <th scope="row">{product.name}<span className="admin-list-slug">{product.slug}</span></th>
                <td>{product.sku ?? "—"}{matchedVariant && <span className="admin-list-slug">Variant: {matchedVariant.name} · {matchedVariant.sku ?? matchedVariant.slug}</span>}</td><td>{product.category.name}</td>
                <td>{product.hasVariants ? "By variant" : product.unitCents ? formatMoney(product.unitCents) : "Inquiry only"}</td>
                <td>{product.active ? "Published" : "Draft"}</td>
                <td>{product.hotSelling ? "Yes" : "—"}</td>
                <td><div className="admin-row-actions"><Link className="text-link" href={`/admintech/products/${product.slug}/edit`} aria-label={`Edit ${product.name}`}>Edit</Link>
                  <AdminDeleteButton kind="product" id={product.slug} name={product.name} /></div></td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      ) : <div className="shop-panel"><h2>{search ? "No products found" : "No products yet"}</h2><p className="shop-note">{search ? "Try another name, slug, or SKU." : "Published products will appear in the storefront."}</p></div>}
      <NumberPagination pathname="/admintech" page={page} pages={pages} label="Product pages" query={search} />
      </AdminListSearch>
    </section>
  );
}
