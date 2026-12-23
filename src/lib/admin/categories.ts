import { Prisma } from "@/generated/prisma/client";
import { getDatabase } from "@/lib/db";
import { productSlugPattern } from "@/lib/shop/model";
import { parseSeoKeywords } from "./seo";

const maxCategoryImageBytes = 3_000_000;
class CategoryInputError extends Error {}

export async function getAdminCategories() {
  return getDatabase().category.findMany({
    orderBy: [{ position: "asc" }, { name: "asc" }],
    select: {
      id: true, name: true, description: true, position: true, active: true,
      imagePath: true, imageMimeType: true, updatedAt: true,
      _count: { select: { products: true } },
    },
  });
}

export async function getAdminCategory(id: string) {
  return getDatabase().category.findUnique({
    where: { id },
    select: {
      id: true, name: true, description: true, position: true, active: true,
      metaTitle: true, metaDescription: true, metaKeywords: true,
      imagePath: true, imageFileName: true, imageMimeType: true, updatedAt: true,
    },
  });
}

function textField(data: FormData, key: string, max: number, label: string) {
  const value = data.get(key);
  if (typeof value !== "string") throw new CategoryInputError(`Enter ${label}.`);
  const text = value.trim();
  if (!text || text.length > max) throw new CategoryInputError(`Enter ${label} (up to ${max} characters).`);
  return text;
}

function optionalText(data: FormData, key: string, max: number, label: string) {
  const value = data.get(key);
  if (typeof value !== "string") throw new CategoryInputError(`Check ${label}.`);
  const text = value.trim();
  if (text.length > max) throw new CategoryInputError(`Keep ${label} under ${max} characters.`);
  return text || null;
}

async function readImage(data: FormData) {
  const file = data.get("image");
  if (!(file instanceof File) || file.size === 0) return undefined;
  if (file.size > maxCategoryImageBytes) throw new CategoryInputError("Keep the category image under 3 MB.");
  const content = Buffer.from(await file.arrayBuffer());
  let mimeType: string;
  if (content.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) mimeType = "image/jpeg";
  else if (content.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) mimeType = "image/png";
  else if (content.subarray(0, 4).toString() === "RIFF" && content.subarray(8, 12).toString() === "WEBP") mimeType = "image/webp";
  else throw new CategoryInputError("Choose a JPEG, PNG, or WebP category image.");
  return { imageFileName: file.name.slice(0, 200), imageMimeType: mimeType, imageContent: content, imagePath: null };
}

export async function writeCategory(data: FormData, editId: string | null) {
  try {
    const id = editId ?? textField(data, "slug", 100, "a URL slug").toLowerCase();
    if (!productSlugPattern.test(id)) throw new CategoryInputError("Use only letters, numbers, and single hyphens in the slug.");
    const name = textField(data, "name", 100, "a category name");
    const description = textField(data, "description", 300, "a short description");
    const positionText = textField(data, "position", 4, "a display order");
    if (!/^\d{1,4}$/.test(positionText)) throw new CategoryInputError("Use a whole number from 0 to 9999 for display order.");
    const metaTitle = optionalText(data, "metaTitle", 120, "the SEO title");
    const metaDescription = optionalText(data, "metaDescription", 320, "the SEO description");
    const keywordsText = optionalText(data, "metaKeywords", 1200, "the SEO keywords") ?? "";
    const metaKeywords = parseSeoKeywords(keywordsText);
    if (!metaKeywords) throw new CategoryInputError("Use up to 20 SEO keywords, each under 60 characters.");
    const image = await readImage(data);
    const removeImage = data.get("removeImage") === "on";
    if (image && removeImage) throw new CategoryInputError("Choose a new image or remove the current one.");
    if (!editId && !image) throw new CategoryInputError("Upload a category image.");
    const fields = {
      name, description, position: Number(positionText), active: data.get("published") === "on",
      metaTitle, metaDescription, metaKeywords,
      ...(image ?? (removeImage ? { imagePath: null, imageFileName: null, imageMimeType: null, imageContent: null } : {})),
    };

    const db = getDatabase();
    if (editId) {
      const current = await db.category.findUnique({ where: { id }, select: { updatedAt: true } });
      if (!current) throw new CategoryInputError("This category no longer exists.");
      if ((current.updatedAt?.toISOString() ?? "") !== data.get("revision")) {
        throw new CategoryInputError("This category changed. Reload the editor before saving again.");
      }
      const saved = await db.category.updateMany({ where: { id, updatedAt: current.updatedAt }, data: fields });
      if (!saved.count) throw new CategoryInputError("This category changed. Reload the editor before saving again.");
    } else {
      await db.category.create({ data: { id, ...fields } });
    }
    return { id };
  } catch (error) {
    if (error instanceof CategoryInputError) return { error: error.message };
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "That category slug is already in use." };
    }
    console.error("Admin category save failed", error instanceof Prisma.PrismaClientKnownRequestError ? error.code : "");
    return { error: "Couldn’t save the category. Try again." };
  }
}
