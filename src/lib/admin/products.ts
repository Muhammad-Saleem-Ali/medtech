import { randomUUID } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import { starterProductImageUrl } from "@/data/products";
import { getDatabase } from "@/lib/db";
import { productSlugPattern } from "@/lib/shop/model";
import { parseSeoKeywords } from "./seo";

export const maxPhotoBytes = 3_000_000;
export const maxProductPhotos = 8;
export const maxVariants = 12;
const photoOrder = [{ position: "asc" }, { id: "asc" }] satisfies Prisma.ProductImageOrderByWithRelationInput[];
const photoSelect = { id: true, fileName: true, url: true };
const variantSelect = {
  slug: true, name: true, sku: true, summary: true, description: true, unitCents: true, regularCents: true, position: true,
  images: { select: photoSelect, orderBy: photoOrder, take: 1 },
} satisfies Prisma.ProductSelect;

class ProductInputError extends Error {}

export async function adminCategories() {
  return getDatabase().category.findMany({
    select: { id: true, name: true }, orderBy: [{ position: "asc" }, { name: "asc" }],
  });
}

export async function getAdminProduct(slug: string) {
  const item = await getDatabase().product.findFirst({
    where: { slug, managed: true, parentSlug: null },
    include: {
      images: { select: photoSelect, orderBy: photoOrder },
      variants: { where: { active: true, managed: true }, orderBy: [{ position: "asc" }, { slug: "asc" }], select: variantSelect },
    },
  });
  if (!item) return null;
  return { ...item, specifications: item.specifications as [string, string][], revision: item.updatedAt?.toISOString() ?? "" };
}

function read(input: FormData, key: string, max: number, label: string, required = false) {
  const value = input.get(key);
  if (typeof value !== "string" && value !== null) throw new ProductInputError(`Check ${label}.`);
  const text = value?.trim() ?? "";
  if ((required && !text) || text.length > max) throw new ProductInputError(`Check ${label} (up to ${max} characters).`);
  return text;
}

function price(value: string, label: string) {
  if (!value) return null;
  if (!/^\d{1,6}(?:\.\d{1,2})?$/.test(value)) throw new ProductInputError(`Enter a valid USD price for ${label}.`);
  const [whole, fraction = ""] = value.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (cents <= 0 || cents > 10_000_000) throw new ProductInputError(`The price for ${label} must be between $0.01 and $100,000.`);
  return cents;
}

function productPrices(input: FormData, priceKey: string, actualKey: string, label: string) {
  const unitCents = price(read(input, priceKey, 10, `the price for ${label}`), label);
  const regularCents = price(read(input, actualKey, 10, `the actual price for ${label}`), label);
  if (unitCents === null) throw new ProductInputError(`Enter the selling price for ${label}.`);
  if (regularCents !== null && unitCents !== null && regularCents < unitCents) {
    throw new ProductInputError(`Actual price must be at least the selling price for ${label}.`);
  }
  return { unitCents, regularCents };
}

function position(value: string) {
  if (!/^\d{0,4}$/.test(value)) throw new ProductInputError("Use a whole number from 0 to 9999 for position.");
  return Number(value);
}

function lines(text: string) {
  return [...new Set(text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean))];
}

function links(text: string) {
  const urls = lines(text);
  if (urls.length > 8 || urls.some((url) => {
    const parsed = URL.parse(url);
    return !parsed || parsed.protocol !== "https:" || parsed.username || parsed.password;
  })) throw new ProductInputError("Use up to eight HTTPS links per media section.");
  return urls;
}

function fileEntries(values: FormDataEntryValue[]) {
  return values.filter((value): value is File => value instanceof File && value.size > 0);
}

async function imageData(file: File) {
  const content = Buffer.from(await file.arrayBuffer());
  let mimeType: string;
  if (content.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) mimeType = "image/jpeg";
  else if (content.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) mimeType = "image/png";
  else if (content.subarray(0, 4).toString() === "RIFF" && content.subarray(8, 12).toString() === "WEBP") mimeType = "image/webp";
  else throw new ProductInputError("Choose JPEG, PNG, or WebP product photos.");
  return { fileName: file.name.slice(0, 200), mimeType, content, url: null };
}

function imageDataFromUrl(url: string) {
  const fileName = url.split("/").pop()?.split("?")[0]?.slice(0, 200) || "cloudinary-image";
  return { fileName, url, mimeType: null, content: null };
}

async function downloadImageDataFromUrl(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new ProductInputError("Could not download one of the image URLs.");
  const content = Buffer.from(await response.arrayBuffer());
  let mimeType: string;
  if (content.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) mimeType = "image/jpeg";
  else if (content.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) mimeType = "image/png";
  else if (content.subarray(0, 4).toString() === "RIFF" && content.subarray(8, 12).toString() === "WEBP") mimeType = "image/webp";
  else throw new ProductInputError("Image URLs must point to JPEG, PNG, or WebP images.");
  return { fileName: imageDataFromUrl(url).fileName, mimeType, content, url: null };
}

function cloudinaryVariantPhoto(url: string) {
  if (!url) return undefined;
  const parsed = URL.parse(url);
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  if (!cloudName || !parsed || url.length > 2048 || parsed.protocol !== "https:"
    || parsed.hostname !== "res.cloudinary.com" || parsed.username || parsed.password
    || !parsed.pathname.startsWith(`/${cloudName}/image/upload/`) || parsed.search || parsed.hash) {
    throw new ProductInputError("Upload each variant photo to Cloudinary before saving.");
  }
  return imageDataFromUrl(parsed.toString());
}

async function parseProduct(data: FormData) {
  const name = read(data, "name", 160, "the product name", true);
  const slug = read(data, "slug", 120, "the slug", true).toLowerCase();
  if (!productSlugPattern.test(slug)) throw new ProductInputError("Use only letters, numbers, and single hyphens in the slug.");
  const categoryId = read(data, "category", 100, "the category", true);
  const sku = read(data, "sku", 80, "the SKU", true).toUpperCase();
  const hasVariants = data.get("type") === "variants";
  const variantRows = hasVariants ? data.getAll("variantRow") : [];
  if (hasVariants && (!variantRows.length || variantRows.length > maxVariants || new Set(variantRows).size !== variantRows.length)) {
    throw new ProductInputError(`Enter between 1 and ${maxVariants} variants.`);
  }

  const files = fileEntries(data.getAll("photos"));
  const photoUrls = links(read(data, "photoUrls", 4500, "the image URLs"));
  if (files.length + photoUrls.length > maxProductPhotos || files.reduce((total, file) => total + file.size, 0) > maxPhotoBytes) {
    throw new ProductInputError("Use up to eight gallery photos and keep new uploads under 3 MB per save.");
  }

  const variants = variantRows.map((key) => {
    if (typeof key !== "string" || !/^[a-zA-Z0-9-]{1,160}$/.test(key)) throw new ProductInputError("Check the variant rows.");
    const variantName = read(data, `name-${key}`, 160, "each variant name", true);
    return {
      slug: read(data, `id-${key}`, 160, "the variant ID"),
      name: variantName,
      sku: read(data, `sku-${key}`, 80, "each variant SKU", true).toUpperCase(),
      summary: read(data, `summary-${key}`, 400, "the variant short description"),
      description: read(data, `description-${key}`, 12000, "the variant full description"),
      ...productPrices(data, `price-${key}`, `actual-price-${key}`, variantName),
      position: position(read(data, `position-${key}`, 4, "the variant position")),
      photo: cloudinaryVariantPhoto(read(data, `photo-url-${key}`, 2048, "the variant photo URL")),
      removePhoto: data.get(`remove-photo-${key}`) === "on",
    };
  });
  const variantIds = variants.map((variant) => variant.slug).filter(Boolean);
  if (new Set(variantIds).size !== variantIds.length || new Set([sku, ...variants.map((variant) => variant.sku)]).size !== variants.length + 1) {
    throw new ProductInputError("Use a different SKU for the product and each variant.");
  }

  const specifications = lines(read(data, "specifications", 4500, "the specifications")).map((line, index) => {
    const separator = line.indexOf(":");
    const label = separator < 0 ? `Detail ${index + 1}` : line.slice(0, separator).trim();
    const value = separator < 0 ? line : line.slice(separator + 1).trim();
    if (!label || !value) throw new ProductInputError(`Check specification "${line.slice(0, 60)}". Use Label: Value.`);
    return [label, value];
  });
  if (new Set(specifications.map(([label]) => label)).size !== specifications.length) throw new ProductInputError("Use each specification label once.");

  const metaKeywords = parseSeoKeywords(read(data, "metaKeywords", 1200, "the SEO keywords"));
  if (!metaKeywords) throw new ProductInputError("Use up to 20 SEO keywords, each under 60 characters.");

  return {
    slug, variants,
    photos: [
      ...(await Promise.all(files.map(imageData))),
      ...(await Promise.all(photoUrls.map(downloadImageDataFromUrl))),
    ],
    removePhotos: data.getAll("removePhoto").filter((entry): entry is string => typeof entry === "string"),
    cover: read(data, "cover", 40, "the cover photo"),
    revision: read(data, "revision", 60, "the product revision"),
    fields: {
      name, sku, categoryId, hasVariants, managed: true,
      summary: read(data, "summary", 400, "the short description", true),
      description: read(data, "description", 12000, "the full description", true),
      metaTitle: read(data, "metaTitle", 120, "the SEO title") || null,
      metaDescription: read(data, "metaDescription", 320, "the SEO description") || null,
      metaKeywords,
      features: lines(read(data, "features", 3500, "the features")),
      specifications,
      ...(hasVariants ? { unitCents: null, regularCents: null } : productPrices(data, "price", "actualPrice", name)),
      position: position(read(data, "position", 4, "the product position")),
      surgicalSet: data.get("surgicalSet") === "on",
      promotional: data.get("promotional") === "on",
      featured: data.get("featured") === "on",
      hotSelling: data.get("hotSelling") === "on",
      active: data.get("published") === "on",
      videoLinks: links(read(data, "videoLinks", 4500, "the video links")),
      documentLinks: links(read(data, "documentLinks", 4500, "the document links")),
    },
  };
}

export async function writeProduct(data: FormData, editSlug: string | null) {
  try {
    const { slug, fields, photos, removePhotos, cover, revision, variants } = await parseProduct(data);
    const db = getDatabase();
    await db.$transaction(async (tx) => {
      if (fields.hotSelling) {
        await tx.$queryRaw`SELECT pg_advisory_xact_lock(20261228, 2) IS NULL AS locked`;
        const selected = await tx.product.count({ where: { hotSelling: true, parentSlug: null, slug: { not: editSlug ?? slug } } });
        if (selected >= 3) throw new ProductInputError("Only three products can be marked Hot selling. Unselect another product first.");
      }
      const category = await tx.category.findUnique({ where: { id: fields.categoryId } });
      if (!category) throw new ProductInputError("Choose a valid category.");

      if (editSlug) {
        const prior = await tx.product.findFirst({ where: { slug: editSlug, managed: true, parentSlug: null }, select: { updatedAt: true } });
        if (!prior || (prior.updatedAt?.toISOString() ?? "") !== revision) {
          throw new ProductInputError("This product changed. Reload the editor before saving again.");
        }
        const starterImage = slug !== editSlug && !photos.length ? starterProductImageUrl(editSlug) : null;
        if (starterImage && !await tx.productImage.findFirst({ where: { productSlug: editSlug }, select: { id: true } })) {
          await tx.productImage.create({ data: { productSlug: editSlug, fileName: `${editSlug}.webp`, url: starterImage, position: 0 } });
        }
        const nextRevision = new Date(Math.max(Date.now(), (prior.updatedAt?.getTime() ?? 0) + 1));
        const locked = await tx.product.updateMany({
          where: { slug: editSlug, managed: true, parentSlug: null, updatedAt: prior.updatedAt }, data: { slug, updatedAt: nextRevision },
        });
        if (!locked.count) throw new ProductInputError("This product changed. Reload the editor before saving again.");
        await tx.product.updateMany({ where: { parentSlug: slug }, data: { sku: null, active: false } });
        await tx.product.update({ where: { slug }, data: { ...fields, updatedAt: nextRevision } });
      } else {
        await tx.product.create({ data: { slug, ...fields } });
      }

      const keep = await tx.productImage.findMany({
        where: { productSlug: slug }, select: { id: true, position: true }, orderBy: photoOrder,
      });
      const removing = new Set(removePhotos);
      if (keep.filter(({ id }) => !removing.has(id)).length + photos.length > maxProductPhotos) {
        throw new ProductInputError("Keep up to eight photos in the product gallery.");
      }
      if (keep.some(({ id }) => removing.has(id))) {
        await tx.productImage.deleteMany({ where: { productSlug: slug, id: { in: keep.filter(({ id }) => removing.has(id)).map(({ id }) => id) } } });
      }
      const highestPosition = keep.reduce((max, photo) => Math.max(max, photo.position), 0);
      const chosenCover = keep.find(({ id }) => id === cover && !removing.has(id));
      if (chosenCover) {
        await tx.productImage.update({ where: { id: chosenCover.id }, data: { position: Math.min(0, ...keep.map(({ position }) => position)) - 1 } });
      }
      if (photos.length) {
        const first = cover === "new" ? Math.min(0, ...keep.map(({ position }) => position)) - 1 : highestPosition + 1;
        await tx.productImage.createMany({ data: photos.map((photo, index) => ({
          ...photo, productSlug: slug, position: index === 0 ? first : highestPosition + index + 1,
        })) });
      }

      for (const variant of variants) {
        const variantFields = {
          parentSlug: slug, name: variant.name, sku: variant.sku, unitCents: variant.unitCents, regularCents: variant.regularCents,
          position: variant.position, categoryId: fields.categoryId, summary: variant.summary, description: variant.description,
          specifications: [], managed: true, active: true,
        };
        const variantSlug = variant.slug || `${slug}-${randomUUID().slice(0, 8)}`;
        if (variant.slug) {
          const edited = await tx.product.updateMany({ where: { slug: variantSlug, parentSlug: slug, managed: true }, data: variantFields });
          if (!edited.count) throw new ProductInputError("A selected variant no longer exists.");
        } else {
          await tx.product.create({ data: { slug: variantSlug, ...variantFields, features: [] } });
        }
        if (variant.removePhoto) {
          await tx.productImage.deleteMany({ where: { productSlug: variantSlug } });
        } else if (variant.photo) {
          const currentPhoto = await tx.productImage.findFirst({ where: { productSlug: variantSlug }, select: { url: true } });
          if (currentPhoto?.url !== variant.photo.url) {
            await tx.productImage.deleteMany({ where: { productSlug: variantSlug } });
            await tx.productImage.create({ data: { ...variant.photo, productSlug: variantSlug, position: 0 } });
          }
        }
      }
    }, { timeout: 15_000 });
    return { slug };
  } catch (error) {
    if (error instanceof ProductInputError) return { error: error.message };
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "That slug or SKU is already in use. Choose a different value." };
    }
    console.error("Admin product save failed", error instanceof Prisma.PrismaClientKnownRequestError ? error.code : "");
    return { error: "Couldn’t save the product. Try again." };
  }
}
