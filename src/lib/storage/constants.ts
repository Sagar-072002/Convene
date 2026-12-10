import type { ImageExtension, ImageKind } from "./types";

export const MAX_IMAGE_BYTES: Record<ImageKind, number> = {
  // Kept small so an event form with both images stays under the 4.5 MB request limit of serverless hosts.
  logo: 1024 * 1024,
  banner: 3 * 1024 * 1024,
};

export const IMAGE_MIME_BY_EXTENSION: Record<ImageExtension, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
};

export const ACCEPTED_IMAGE_TYPES = Object.values(IMAGE_MIME_BY_EXTENSION).join(",");

export const UPLOADS_URL_PREFIX = "/uploads";

/** Random UUID + known extension. Anything else is rejected, which blocks path traversal. */
export const STORED_FILENAME_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$/;
