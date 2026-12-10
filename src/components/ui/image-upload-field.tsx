"use client";

import { useEffect, useState, type ChangeEvent } from "react";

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
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setClientError(null);
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      setClientError(`Image must be smaller than ${maxSizeMb} MB`);
      event.target.value = "";
      setPreviewUrl(null);
      return;
    }
    setPreviewUrl(URL.createObjectURL(file));
  }

  const errorMessage = clientError ?? errors?.[0];

  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">
        {label} <span className="font-normal text-slate-400">{currentUrl ? "(choose a file to replace it)" : "(optional)"}</span>
      </label>
      <div className="flex items-center gap-3">
        {!previewUrl && currentUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- already-saved local upload
          <img src={currentUrl} alt="Current image" className="h-14 w-14 rounded-lg object-cover ring-1 ring-slate-200" />
        )}
        {previewUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- local blob preview, not optimizable
          <img src={previewUrl} alt="Selected preview" className="h-14 w-14 rounded-lg object-cover ring-1 ring-slate-200" />
        )}
        <input
          id={name}
          name={name}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES}
          onChange={handleChange}
          aria-invalid={Boolean(errorMessage)}
          className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
        />
      </div>
      {hint && !errorMessage && <p className="text-xs text-slate-500">{hint}</p>}
      {errorMessage && (
        <p role="alert" className="text-xs text-red-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
