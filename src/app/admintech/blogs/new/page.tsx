import { redirect } from "next/navigation";
import { adminSession } from "@/lib/admin/session";
import { BlogEditor } from "../BlogEditor";

export default async function CreateBlogPage() {
  if (!await adminSession()) redirect("/admintech");
  return <BlogEditor post={null} />;
}
