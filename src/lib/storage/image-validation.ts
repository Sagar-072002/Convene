import { MAX_IMAGE_BYTES } from "./constants";
import { UploadError, type ImageExtension, type ImageKind } from "./types";

/** Detects the real image type from magic bytes; the client-supplied MIME type is never trusted. */
export function detectImageExtension(data: Buffer): ImageExtension | null {
  const isPng = data.length > 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (isPng) return "png";

  const isJpeg = data.length > 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
  if (isJpeg) return "jpg";

  const isWebp =
    data.length > 12 && data.subarray(0, 4).toString("ascii") === "RIFF" && data.subarray(8, 12).toString("ascii") === "WEBP";
  if (isWebp) return "webp";

  return null;
}

export interface ValidatedImage {
  data: Buffer;
  extension: ImageExtension;
}

/** Validates an uploaded form file. Returns null when no file was chosen; throws UploadError when invalid. */
export async function validateImageFile(file: FormDataEntryValue | null, kind: ImageKind): Promise<ValidatedImage | null> {
  if (!(file instanceof File) || file.size === 0) return null;

  const maxBytes = MAX_IMAGE_BYTES[kind];
  if (file.size > maxBytes) {
    throw new UploadError(`Image must be smaller than ${maxBytes / (1024 * 1024)} MB`);
  }

  const data = Buffer.from(await file.arrayBuffer());
  const extension = detectImageExtension(data);
  if (!extension) {
    throw new UploadError("Only PNG, JPG or WebP images are allowed");
  }
  return { data, extension };
}
