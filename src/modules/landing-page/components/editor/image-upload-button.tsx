"use client";

import { ImagePlus, X } from "lucide-react";
import { useId, useRef, useState, type ChangeEvent } from "react";

import { SafeImage } from "../renderer/safe-image";
import { uploadLandingImageAction } from "../../actions";

interface ImageUploadButtonProps {
  eventId: string;
  label: string;
  value: string;
  onChange: (url: string) => void;
}

export function ImageUploadButton({ eventId, label, value, onChange }: ImageUploadButtonProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    setIsUploading(true);
    const formData = new FormData();
    formData.set("image", file);
    const result = await uploadLandingImageAction(eventId, formData);
    setIsUploading(false);
    if (inputRef.current) inputRef.current.value = "";
    if (result.ok) onChange(result.url);
    else setError(result.message);
  }

  return (
    <div className="space-y-1">
      <span className="block text-xs font-medium text-stone-600">{label}</span>
      <div className="flex items-center gap-3">
        {value ? (
          <SafeImage src={value} alt="" size={48} className="size-12 rounded-lg object-cover ring-1 ring-stone-200" />
        ) : (
          <span className="flex size-12 items-center justify-center rounded-lg bg-white text-stone-400 ring-1 ring-stone-200" aria-hidden="true">
            <ImagePlus className="size-5" />
          </span>
        )}
        <input ref={inputRef} id={inputId} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleChange} disabled={isUploading} className="sr-only" />
        <label htmlFor={inputId} className="cursor-pointer rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 shadow-sm ring-1 ring-stone-300 transition-colors hover:bg-stone-50 focus-within:ring-2">
          {isUploading ? "Uploading..." : value ? "Replace" : "Upload"}
        </label>
        {value && (
          <button type="button" onClick={() => onChange("")} aria-label="Remove image" className="rounded-md p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600">
            <X className="size-4" />
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
