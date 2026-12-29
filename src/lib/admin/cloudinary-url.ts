export function cloudinaryImageUrl(value: string) {
  let url: URL;
  try { url = new URL(value); }
  catch { return null; }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  if (!cloudName || value.length > 2048 || url.protocol !== "https:" || url.hostname !== "res.cloudinary.com"
    || url.port || url.username || url.password || !url.pathname.startsWith(`/${cloudName}/image/upload/`)
    || url.search || url.hash) return null;

  return url.toString();
}
