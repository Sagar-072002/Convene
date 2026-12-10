"use client";

import { ImagePlus, X } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

import { cn } from "@/lib/cn";
import { ACCEPTED_IMAGE_TYPES } from "@/lib/storage/constants";

interface ImageUploadFieldProps {
  name: string;
  label: string;
  maxSizeMb: number;
  hint?: string;
  /** An already-saved image, shown until a new file is chosen. */
  currentUrl?: string | null;
  errors?: string[];
}

export function ImageUploadField({ name, label, maxSizeMb, hint, currentUrl, errors }: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function clearSelection() {
    if (inputRef.current) inputRef.current.value = "";
    setPreviewUrl(null);
    setFileName(null);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setClientError(null);
    if (!file) {
      clearSelection();
      return;
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      setClientError(`Image must be smaller than ${maxSizeMb} MB`);
      clearSelection();
      return;
    }
    setPreviewUrl(URL.createObjectURL(file));
    setFileName(file.name);
  }

  const errorMessage = clientError ?? errors?.[0];
  const shownUrl = previewUrl ?? currentUrl ?? null;

  return (
    <div className="space-y-1.5">
      <span className="block text-sm font-medium text-slate-700">
        {label} <span className="font-normal text-slate-400">(optional)</span>
      </span>
      <label
        htmlFor={name}
        className={cn(
          "group flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed p-4 transition-colors",
          errorMessage ? "border-red-300 bg-red-50/40" : "border-slate-300 bg-slate-50/50 hover:border-indigo-400 hover:bg-indigo-50/40",
        )}
      >
        {shownUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- local blob preview or already-saved upload
          <img src={shownUrl} alt="Selected preview" className="size-16 shrink-0 rounded-lg object-cover ring-1 ring-slate-200" />
        ) : (
          <span className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-white text-slate-400 ring-1 ring-slate-200 group-hover:text-indigo-500" aria-hidden="true">
            <ImagePlus className="size-6" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-slate-800">{fileName ?? (currentUrl ? "Replace image" : "Choose an image")}</span>
          <span className="block text-xs text-slate-500">{hint ?? `PNG, JPG or WebP, up to ${maxSizeMb} MB`}</span>
        </span>
        {previewUrl && (
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              clearSelection();
            }}
            aria-label="Remove selected image"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-700"
          >
            <X className="size-4" />
          </button>
        )}
        <input ref={inputRef} id={name} name={name} type="file" accept={ACCEPTED_IMAGE_TYPES} onChange={handleChange} aria-invalid={Boolean(errorMessage)} className="sr-only" />
      </label>
      {errorMessage && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
