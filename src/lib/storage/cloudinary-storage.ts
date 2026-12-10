import "server-only";

import { randomUUID } from "node:crypto";

import { IMAGE_MIME_BY_EXTENSION } from "./constants";
import { CLOUDINARY_FOLDER, isOwnCloudinaryUrl, publicIdFromUrl, signCloudinaryParams } from "./cloudinary-utils";
import { UploadError, type ImageExtension, type StorageProvider } from "./types";

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

const REQUEST_TIMEOUT_MS = 20000;

async function postToCloudinary(config: CloudinaryConfig, action: "upload" | "destroy", params: Record<string, string>, file?: Blob): Promise<Response> {
  const timestamp = Math.floor(Date.now() / 1000);
  const signedParams = { ...params, timestamp };

  const body = new FormData();
  for (const [key, value] of Object.entries(signedParams)) body.set(key, String(value));
  body.set("api_key", config.apiKey);
  body.set("signature", signCloudinaryParams(signedParams, config.apiSecret));
  if (file) body.set("file", file, "upload");

  return fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/image/${action}`, {
    method: "POST",
    body,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
}

export function createCloudinaryProvider(config: CloudinaryConfig): StorageProvider {
  return {
    async save(data: Buffer, extension: ImageExtension): Promise<string> {
      const blob = new Blob([new Uint8Array(data)], { type: IMAGE_MIME_BY_EXTENSION[extension] });
      try {
        const response = await postToCloudinary(config, "upload", { public_id: `${CLOUDINARY_FOLDER}/${randomUUID()}` }, blob);
        const result = (await response.json()) as { secure_url?: string; error?: { message?: string } };
        if (!response.ok || !result.secure_url) {
          throw new Error(result.error?.message ?? `Cloudinary responded with ${response.status}`);
        }
        return result.secure_url;
      } catch (error) {
        console.error("Cloudinary upload failed", error);
        throw new UploadError("The image could not be uploaded. Please try again.");
      }
    },

    async remove(url: string): Promise<void> {
      const publicId = publicIdFromUrl(url, config.cloudName);
      if (!publicId) return;
      try {
        await postToCloudinary(config, "destroy", { public_id: publicId });
      } catch (error) {
        // A leftover file is harmless; failing the user's request over it would not be.
        console.error("Cloudinary delete failed", error);
      }
    },

    owns(url: string): boolean {
      return isOwnCloudinaryUrl(url, config.cloudName);
    },
  };
}
