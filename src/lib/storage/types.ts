export type ImageExtension = "png" | "jpg" | "webp";

/** Storage backends (local disk now, Cloudinary/S3 later) implement this contract. */
export interface StorageProvider {
  /** Persists the bytes and returns the public URL path of the stored file. */
  save(data: Buffer, extension: ImageExtension): Promise<string>;
  /** Removes a previously saved file. Missing files are ignored. */
  remove(url: string): Promise<void>;
}

export type ImageKind = "logo" | "banner";

export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UploadError";
  }
}
