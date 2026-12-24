import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

function ensureConfigured() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return cloudinary;
}

export async function uploadImage(
  fileBuffer: Buffer,
  options: { folder?: string; publicId?: string } = {},
): Promise<UploadApiResponse> {
  const client = ensureConfigured();

  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      {
        folder: options.folder ?? "medtech",
        public_id: options.publicId,
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload failed"));
          return;
        }
        resolve(result);
      },
    );

    stream.end(fileBuffer);
  });
}

export async function deleteImage(publicId: string) {
  const client = ensureConfigured();
  return client.uploader.destroy(publicId, { resource_type: "image" });
}

