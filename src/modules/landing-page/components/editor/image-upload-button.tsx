"use client";

import { useRef, useState, type ChangeEvent } from "react";

import { SafeImage } from "../renderer/safe-image";
import { uploadLandingImageAction } from "../../actions";

interface ImageUploadButtonProps {
  eventId: string;
  label: string;
  value: string;
  onChange: (url: string) => void;
}

export function ImageUploadButton({ eventId, label, value, onChange }: ImageUploadButtonProps) {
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
      <span className="block text-xs font-medium text-slate-600">{label}</span>
      <div className="flex items-center gap-3">
        {value && <SafeImage src={value} alt="" size={48} className="h-12 w-12 rounded-lg object-cover ring-1 ring-slate-200" />}
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleChange} disabled={isUploading} className="sr-only" id={`${label}-${eventId}`} />
        <label
          htmlFor={`${label}-${eventId}`}
          className="cursor-pointer rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
        >
          {isUploading ? "Uploading..." : value ? "Replace" : "Upload"}
        </label>
        {value && (
          <button type="button" onClick={() => onChange("")} className="text-xs font-medium text-red-600 hover:underline">
            Remove
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
