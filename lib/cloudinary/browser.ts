import imageCompression from "browser-image-compression";

export type UploadedPhoto = {
  url: string;
  publicId: string;
  takenAt: string;
};

export async function uploadToCloudinary(file: File): Promise<UploadedPhoto> {
  // 1. compress first (≤1600px longest edge, ~80%)
  const compressed = await imageCompression(file, {
    maxSizeMB: 1.5,
    maxWidthOrHeight: 1600,
    useWebWorker: true,
    initialQuality: 0.8,
  });

  // 2. get unsigned upload params (cloud name, preset, user-scoped folder)
  const paramsRes = await fetch("/api/cloudinary/sign", { method: "POST" });
  if (!paramsRes.ok) throw new Error("Failed to get upload params");
  const params = await paramsRes.json();

  // 3. upload to Cloudinary (unsigned — preset must be marked Unsigned)
  const fd = new FormData();
  fd.append("file", compressed);
  fd.append("upload_preset", params.uploadPreset);
  fd.append("folder", params.folder);

  const url = `https://api.cloudinary.com/v1_1/${params.cloudName}/image/upload`;
  const res = await fetch(url, { method: "POST", body: fd });
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Upload failed: ${msg}`);
  }
  const json = (await res.json()) as { secure_url: string; public_id: string };
  return {
    url: json.secure_url,
    publicId: json.public_id,
    takenAt: new Date().toISOString(),
  };
}
