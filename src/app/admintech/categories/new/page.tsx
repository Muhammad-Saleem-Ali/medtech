import { redirect } from "next/navigation";
import { adminSession } from "@/lib/admin/session";
import { CategoryEditor } from "../CategoryEditor";

export default async function CreateCategoryPage() {
  if (!await adminSession()) redirect("/admintech");
  return <CategoryEditor category={null} />;
}
