import { notFound, redirect } from "next/navigation";
import { adminCategories, getAdminProduct } from "@/lib/admin/products";
import { adminSession } from "@/lib/admin/session";
import { ProductEditor } from "../../ProductEditor";

export default async function EditProductPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!await adminSession()) redirect("/admintech");
  const { slug } = await params;
  const [product, categories] = await Promise.all([getAdminProduct(slug), adminCategories()]);
  if (!product) notFound();
  return <ProductEditor categories={categories} product={product} />;
}
