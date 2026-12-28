import { NextResponse } from "next/server";
import { uploadImage } from "@/lib/cloudinary";
import { adminSession } from "@/lib/admin/session";

export async function POST(request: Request) {
  if (!await adminSession()) return NextResponse.json({ error: "Your admin session expired. Sign in again." }, { status: 401 });
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = formData.get("folder");

    if (!(file instanceof File) || !file.size) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (file.size > 3_000_000) return NextResponse.json({ error: "Keep images under 3 MB." }, { status: 413 });

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const validImage = buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))
      || buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      || (buffer.subarray(0, 4).toString() === "RIFF" && buffer.subarray(8, 12).toString() === "WEBP");
    if (!validImage) return NextResponse.json({ error: "Choose a JPEG, PNG, or WebP image." }, { status: 400 });

    const result = await uploadImage(buffer, {
      folder: typeof folder === "string" && folder.trim() ? folder.trim() : "medtech",
    });

    return NextResponse.json({
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

