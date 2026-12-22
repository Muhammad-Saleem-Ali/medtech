import { redirect } from "next/navigation";
import { adminCategories } from "@/lib/admin/products";
import { adminSession } from "@/lib/admin/session";
import { ProductEditor } from "../ProductEditor";

export default async function CreateProductPage() {
  if (!await adminSession()) redirect("/admintech");
  return <ProductEditor categories={await adminCategories()} product={null} />;
}
