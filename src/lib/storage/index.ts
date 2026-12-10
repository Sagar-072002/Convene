import "server-only";

import { env } from "@/config/env";
import { createCloudinaryProvider } from "./cloudinary-storage";
import { localStorageProvider } from "./local-storage";
import type { ImageKind, StorageProvider } from "./types";
import { validateImageFile } from "./image-validation";

/**
 * Active storage backend: Cloudinary when its three settings are present (needed on serverless hosts,
 * where local files do not persist), otherwise local disk for development.
 */
export const storage: StorageProvider =
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
    ? createCloudinaryProvider({ cloudName: env.CLOUDINARY_CLOUD_NAME, apiKey: env.CLOUDINARY_API_KEY, apiSecret: env.CLOUDINARY_API_SECRET })
    : localStorageProvider;

/**
 * Validates and stores an image from a form field.
 * Returns the public URL, or null when no file was provided. Throws UploadError for invalid files.
 */
export async function saveImageFromForm(file: FormDataEntryValue | null, kind: ImageKind): Promise<string | null> {
  const image = await validateImageFile(file, kind);
  return image ? storage.save(image.data, image.extension) : null;
}

export { UploadError } from "./types";
