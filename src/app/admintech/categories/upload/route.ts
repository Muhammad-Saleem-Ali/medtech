import { NextResponse } from "next/server";
import { adminSession } from "@/lib/admin/session";
import { uploadImage } from "@/lib/cloudinary";

export async function POST(request: Request) {
  if (!await adminSession()) {
    return NextResponse.json({ error: "Your admin session expired. Sign in again." }, { status: 401 });
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) {
    return NextResponse.json({ error: "Choose a category image." }, { status: 400 });
  }
  if (file.size > 3_000_000) {
    return NextResponse.json({ error: "Keep the category image under 3 MB." }, { status: 413 });
  }

  const content = Buffer.from(await file.arrayBuffer());
  const validImage = content.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))
    || content.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    || (content.subarray(0, 4).toString() === "RIFF" && content.subarray(8, 12).toString() === "WEBP");
  if (!validImage) {
    return NextResponse.json({ error: "Choose a JPEG, PNG, or WebP category image." }, { status: 400 });
  }

  try {
    const uploaded = await uploadImage(content, { folder: "medtech/categories" });
    return NextResponse.json({ url: uploaded.secure_url });
  } catch {
    return NextResponse.json({ error: "Cloudinary upload failed. Try again." }, { status: 502 });
  }
}
