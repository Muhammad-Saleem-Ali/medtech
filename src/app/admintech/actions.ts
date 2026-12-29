"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { adminSession, signInAdmin, signOutAdmin } from "@/lib/admin/session";
import { writeProduct } from "@/lib/admin/products";
import { writeCategory } from "@/lib/admin/categories";
import { writeBlogPost } from "@/lib/admin/blog";
import { getDatabase } from "@/lib/db";
import { orderIdPattern, productSlugPattern } from "@/lib/shop/model";
import { isOrderStatus } from "@/lib/shop/order-status";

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
    updateTag("catalog");
    revalidatePath("/admintech");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${result.slug}`);
    if (editSlug && editSlug !== result.slug) revalidatePath(`/products/${editSlug}`);
    revalidatePath("/cart");
    revalidatePath("/checkout");
    revalidatePath("/sitemap.xml");
  }
  return result;
}

export async function saveCategory(editId: string | null, data: FormData) {
  if (!await adminSession()) return { error: "Your admin session expired. Sign in again." };
  if (editId !== null && (typeof editId !== "string" || editId.length > 100)) return { error: "Invalid category." };
  const result = await writeCategory(data, editId);
  if ("id" in result) {
    updateTag("catalog");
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
    updateTag("blog");
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${result.slug}`);
    revalidatePath("/admintech/blogs");
    revalidatePath(`/admintech/blogs/${result.slug}/edit`);
    revalidatePath("/sitemap.xml");
  }
  return result;
}

export async function deleteAdminItem(kind: "product" | "category" | "article", id: string): Promise<{ error: string }> {
  if (!await adminSession()) return { error: "Your admin session expired. Sign in again." };
  if (typeof id !== "string" || id.length > (kind === "category" ? 100 : 120) || !productSlugPattern.test(id)) {
    return { error: "Invalid item." };
  }
  const db = getDatabase();

  try {
    if (kind === "product") {
      const deleted = await db.$transaction(async (tx) => {
        const product = await tx.product.findFirst({ where: { slug: id, managed: true, parentSlug: null }, select: { slug: true } });
        if (!product) return false;
        await tx.product.deleteMany({ where: { parentSlug: id } });
        return (await tx.product.deleteMany({ where: { slug: id, managed: true, parentSlug: null } })).count > 0;
      });
      if (!deleted) return { error: "This product no longer exists." };
      updateTag("catalog");
      revalidatePath("/admintech");
      revalidatePath("/");
      revalidatePath("/products");
      revalidatePath(`/products/${id}`);
      revalidatePath("/cart");
      revalidatePath("/checkout");
      revalidatePath("/sitemap.xml");
    } else if (kind === "category") {
      const category = await db.category.findUnique({ where: { id }, select: { _count: { select: { products: true } } } });
      if (!category) return { error: "This category no longer exists." };
      if (category._count.products) return { error: "Move or delete this category’s products first." };
      const deleted = await db.category.deleteMany({ where: { id, products: { none: {} } } });
      if (!deleted.count) return { error: "This category changed. Refresh the page and try again." };
      updateTag("catalog");
      revalidatePath("/admintech/categories");
      revalidatePath("/admintech");
      revalidatePath("/");
      revalidatePath("/products");
      revalidatePath("/sitemap.xml");
    } else if (kind === "article") {
      const deleted = await db.blogPost.deleteMany({ where: { slug: id } });
      if (!deleted.count) return { error: "This article no longer exists." };
      updateTag("blog");
      revalidatePath("/admintech/blogs");
      revalidatePath("/");
      revalidatePath("/blog");
      revalidatePath(`/blog/${id}`);
      revalidatePath("/sitemap.xml");
    } else {
      return { error: "Invalid item." };
    }
    return { error: "" };
  } catch {
    return { error: "Couldn’t delete this item. Refresh the page and try again." };
  }
}

export async function changeOrderStatus(_previous: { error: string; saved: boolean }, data: FormData) {
  if (!await adminSession()) return { error: "Your admin session expired. Sign in again.", saved: false };
  const id = data.get("id");
  const status = data.get("status");
  const previousStatus = data.get("previousStatus");
  if (typeof id !== "string" || !orderIdPattern.test(id) || !isOrderStatus(status) || !isOrderStatus(previousStatus)) {
    return { error: "Choose a valid order and status.", saved: false };
  }
  try {
    const updated = await getDatabase().storeOrder.updateMany({
      where: { id, status: previousStatus }, data: { status },
    });
    if (!updated.count) return { error: "This order changed. Refresh the page and try again.", saved: false };
    revalidatePath("/admintech/orders");
    revalidatePath(`/admintech/orders/${id}`);
    revalidatePath("/account");
    revalidatePath(`/orders/${id}`);
    return { error: "", saved: true };
  } catch {
    return { error: "Couldn’t update the order. Try again.", saved: false };
  }
}
