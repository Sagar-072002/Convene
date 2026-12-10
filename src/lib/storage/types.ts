export type ImageExtension = "png" | "jpg" | "webp";

/** Storage backends (local disk or Cloudinary) implement this contract. */
export interface StorageProvider {
  /** Persists the bytes and returns the public URL path of the stored file. */
  save(data: Buffer, extension: ImageExtension): Promise<string>;
  /** Removes a previously saved file. Missing files are ignored. */
  remove(url: string): Promise<void>;
  /** True when the URL points at a file this backend stored, so users cannot reference arbitrary external images. */
  owns(url: string): boolean;
}

export type ImageKind = "logo" | "banner";

export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UploadError";
  }
}
