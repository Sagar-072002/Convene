import { createHash } from "node:crypto";

/** Every file this app stores in Cloudinary lives under this folder, named by a random UUID. */
export const CLOUDINARY_FOLDER = "convene";

/**
 * Signs upload or delete parameters the way Cloudinary expects: sort the parameters,
 * join them as key=value pairs with "&", append the API secret and take the SHA-1.
 */
export function signCloudinaryParams(params: Record<string, string | number>, apiSecret: string): string {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(`${toSign}${apiSecret}`).digest("hex");
}

function deliveryPrefix(cloudName: string): string {
  return `https://res.cloudinary.com/${cloudName}/image/upload/`;
}

/** True for image URLs that belong to this app's own Cloudinary account. */
export function isOwnCloudinaryUrl(url: string, cloudName: string): boolean {
  return url.startsWith(deliveryPrefix(cloudName));
}

/**
 * Extracts the public ID ("convene/<uuid>") from a delivery URL such as
 * https://res.cloudinary.com/demo/image/upload/v1700000000/convene/<uuid>.png
 * Returns null for anything that is not one of this app's own files.
 */
export function publicIdFromUrl(url: string, cloudName: string): string | null {
  if (!isOwnCloudinaryUrl(url, cloudName)) return null;
  const path = url.slice(deliveryPrefix(cloudName).length).replace(/^v\d+\//, "");
  const match = new RegExp(`^(${CLOUDINARY_FOLDER}/[0-9a-f-]{36})\\.(png|jpg|webp)$`).exec(path);
  return match ? match[1] : null;
}
