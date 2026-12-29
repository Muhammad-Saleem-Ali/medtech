import { loadEnvConfig } from "@next/env";
import { uploadImage } from "../src/lib/cloudinary";
import { cloudinaryImageUrl } from "../src/lib/admin/cloudinary-url";
import { getDatabase } from "../src/lib/db";

loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");

async function main() {
  if (!process.argv.includes("--apply")) {
    throw new Error("Pass --apply to upload legacy images and clear their database bytes.");
  }
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    throw new Error("Configure Cloudinary before moving database images.");
  }
  const db = getDatabase(process.env.DIRECT_URL || process.env.DATABASE_URL);
  let moved = 0;
  let cleared = 0;

  async function destination(content: Uint8Array, folder: string, publicId: string) {
    const uploaded = await uploadImage(Buffer.from(content), { folder, publicId });
    const url = cloudinaryImageUrl(uploaded.secure_url);
    if (!url) throw new Error(`Cloudinary returned an invalid URL for ${folder}/${publicId}.`);
    return url;
  }

  try {
    const productIds = await db.productImage.findMany({ where: { content: { not: null } }, select: { id: true } });
    const categoryIds = await db.category.findMany({ where: { imageContent: { not: null } }, select: { id: true } });
    const blogSlugs = await db.blogPost.findMany({ where: { coverImageContent: { not: null } }, select: { slug: true } });
    console.log(`Legacy images: ${productIds.length} product, ${categoryIds.length} category, ${blogSlugs.length} article.`);

    for (const { id } of productIds) {
      const image = await db.productImage.findUnique({ where: { id }, select: { content: true, url: true } });
      if (!image?.content) continue;
      const url = image.url ?? await destination(image.content, "medtech/migrated/products", id);
      const updated = await db.productImage.updateMany({
        where: { id, content: { not: null }, url: image.url },
        data: { url, content: null, mimeType: null },
      });
      if (updated.count) { moved += image.url ? 0 : 1; cleared++; }
    }

    for (const { id } of categoryIds) {
      const category = await db.category.findUnique({ where: { id }, select: { imageContent: true, imagePath: true, updatedAt: true } });
      if (!category?.imageContent) continue;
      const imagePath = category.imagePath ?? await destination(category.imageContent, "medtech/migrated/categories", id);
      const updated = await db.category.updateMany({
        where: { id, updatedAt: category.updatedAt, imageContent: { not: null }, imagePath: category.imagePath },
        data: { imagePath, imageContent: null, imageMimeType: null },
      });
      if (updated.count) { moved += category.imagePath ? 0 : 1; cleared++; }
    }

    for (const { slug } of blogSlugs) {
      const post = await db.blogPost.findUnique({ where: { slug }, select: { coverImageContent: true, coverImagePath: true, updatedAt: true } });
      if (!post?.coverImageContent) continue;
      const coverImagePath = post.coverImagePath ?? await destination(post.coverImageContent, "medtech/migrated/blogs", slug);
      const updated = await db.blogPost.updateMany({
        where: { slug, updatedAt: post.updatedAt, coverImageContent: { not: null }, coverImagePath: post.coverImagePath },
        data: { coverImagePath, coverImageContent: null, coverImageMimeType: null },
      });
      if (updated.count) { moved += post.coverImagePath ? 0 : 1; cleared++; }
    }

    const [productBytes, categoryBytes, blogBytes] = await Promise.all([
      db.productImage.count({ where: { content: { not: null } } }),
      db.category.count({ where: { imageContent: { not: null } } }),
      db.blogPost.count({ where: { coverImageContent: { not: null } } }),
    ]);
    console.log(`Uploaded ${moved} images; cleared ${cleared} database blobs. Remaining blobs: ${productBytes + categoryBytes + blogBytes}.`);
    if (productBytes + categoryBytes + blogBytes) throw new Error("Some image bytes remain. Re-run the script after resolving the upload error.");
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Image migration failed.");
  process.exitCode = 1;
});
