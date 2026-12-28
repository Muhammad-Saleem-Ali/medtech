"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminSession, signInAdmin, signOutAdmin } from "@/lib/admin/session";
import { writeProduct } from "@/lib/admin/products";
import { writeCategory } from "@/lib/admin/categories";
import { writeBlogPost } from "@/lib/admin/blog";

export async function adminLogin(_previous: string, input: FormData) {
  const email = input.get("email");
  const password = input.get("password");
  if (typeof email !== "string" || typeof password !== "string" || email.length > 254 || password.length > 256) {
    return "Enter your admin email and password.";
  }
  let error: string | undefined;
  try {
    error = await signInAdmin(email, password);
  } catch {
    return "Couldn’t sign in. Try again.";
  }
  if (error) return error;
  redirect("/admintech");
}

export async function adminLogout() {
  await signOutAdmin();
  redirect("/admintech");
}

export async function saveProduct(editSlug: string | null, data: FormData) {
  if (!await adminSession()) return { error: "Your admin session expired. Sign in again." };
  if (editSlug !== null && (typeof editSlug !== "string" || editSlug.length > 120)) return { error: "Invalid product." };
  const result = await writeProduct(data, editSlug);
  if ("slug" in result) {
    revalidatePath("/admintech");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${result.slug}`);
  }
  return result;
}

export async function saveCategory(editId: string | null, data: FormData) {
  if (!await adminSession()) return { error: "Your admin session expired. Sign in again." };
  if (editId !== null && (typeof editId !== "string" || editId.length > 100)) return { error: "Invalid category." };
  const result = await writeCategory(data, editId);
  if ("id" in result) {
    revalidatePath("/admintech");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/admintech/categories/${result.id}/edit`);
  }
  return result;
}

export async function saveBlogPost(editSlug: string | null, data: FormData) {
  if (!await adminSession()) return { error: "Your admin session expired. Sign in again." };
  if (editSlug !== null && (typeof editSlug !== "string" || editSlug.length > 120)) return { error: "Invalid article." };
  const result = await writeBlogPost(data, editSlug);
  if ("slug" in result) {
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${result.slug}`);
    revalidatePath("/admintech/blogs");
    revalidatePath(`/admintech/blogs/${result.slug}/edit`);
    revalidatePath("/sitemap.xml");
  }
  return result;
}
