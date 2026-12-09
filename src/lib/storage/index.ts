import "server-only";

import { localStorageProvider } from "./local-storage";
import type { ImageKind, StorageProvider } from "./types";
import { validateImageFile } from "./image-validation";

/** Active storage backend. Swap this one line to move to Cloudinary or S3. */
export const storage: StorageProvider = localStorageProvider;

/**
 * Validates and stores an image from a form field.
 * Returns the public URL, or null when no file was provided. Throws UploadError for invalid files.
 */
export async function saveImageFromForm(file: FormDataEntryValue | null, kind: ImageKind): Promise<string | null> {
  const image = await validateImageFile(file, kind);
  return image ? storage.save(image.data, image.extension) : null;
}

export { UploadError } from "./types";
