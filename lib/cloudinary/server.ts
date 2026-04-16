import { v2 as cloudinary } from "cloudinary";

let configured = false;

function ensureConfig() {
  if (configured) return;
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME;
  const api_key = process.env.CLOUDINARY_API_KEY;
  const api_secret = process.env.CLOUDINARY_API_SECRET;

  if (!cloud_name || !api_key || !api_secret) {
    throw new Error("Cloudinary env vars are missing");
  }

  cloudinary.config({
    cloud_name,
    api_key,
    api_secret,
    secure: true,
  });
  configured = true;
}

export function getCloudinary() {
  ensureConfig();
  return cloudinary;
}

export type UnsignedUploadParams = {
  cloudName: string;
  uploadPreset: string;
  folder: string;
};

/**
 * Returns params the browser needs for an unsigned direct upload.
 * The upload preset itself must be marked "Unsigned" in Cloudinary.
 * Folder is still scoped per user for organization.
 */
export function getUnsignedUploadParams(userId: string): UnsignedUploadParams {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
  if (!cloudName || !uploadPreset) {
    throw new Error("Cloudinary cloud name or upload preset is missing");
  }
  const baseFolder =
    process.env.CLOUDINARY_UPLOAD_FOLDER ?? "zerka/treatment-photos";
  return {
    cloudName,
    uploadPreset,
    folder: `${baseFolder}/${userId}`,
  };
}

export async function deleteCloudinaryAsset(publicId: string) {
  ensureConfig();
  return cloudinary.uploader.destroy(publicId);
}
