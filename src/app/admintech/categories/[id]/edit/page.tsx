import { notFound, redirect } from "next/navigation";
import { adminSession } from "@/lib/admin/session";
import { getAdminCategory } from "@/lib/admin/categories";
import { CategoryEditor } from "../../CategoryEditor";

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  if (!await adminSession()) redirect("/admintech");
  const { id } = await params;
  const category = await getAdminCategory(id);
  if (!category) notFound();
  return <CategoryEditor category={{
    ...category,
    image: category.imageMimeType ? `/api/category-images/${encodeURIComponent(id)}?v=${category.updatedAt?.getTime() ?? 0}` : category.imagePath,
    revision: category.updatedAt?.toISOString() ?? "",
  }} />;
}
