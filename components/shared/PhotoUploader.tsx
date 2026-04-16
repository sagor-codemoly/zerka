"use client";

import * as React from "react";
import Image from "next/image";
import { Camera, X, Loader2 } from "lucide-react";
import { uploadToCloudinary, type UploadedPhoto } from "@/lib/cloudinary/browser";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  value: UploadedPhoto[];
  onChange: (photos: UploadedPhoto[]) => void;
  capture?: boolean;
};

export function PhotoUploader({ label, value, onChange, capture = true }: Props) {
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      const uploads: UploadedPhoto[] = [];
      for (const file of Array.from(files)) {
        const up = await uploadToCloudinary(file);
        uploads.push(up);
      }
      onChange([...value, ...uploads]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const remove = (publicId: string) => {
    onChange(value.filter((p) => p.publicId !== publicId));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <label
          className={cn(
            "inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-input px-3 text-sm hover:bg-muted",
            uploading && "pointer-events-none opacity-60"
          )}
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Camera className="h-4 w-4" />
          )}
          Lägg till
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            {...(capture ? { capture: "environment" } : {})}
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </label>
      </div>

      {error ? <p className="text-xs text-destructive">{error}</p> : null}

      {value.length > 0 ? (
        <div className="grid grid-cols-3 gap-2">
          {value.map((p) => (
            <div
              key={p.publicId}
              className="relative aspect-square overflow-hidden rounded-lg border border-border"
            >
              <Image
                src={p.url}
                alt=""
                fill
                sizes="(max-width:640px) 33vw, 180px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => remove(p.publicId)}
                className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
