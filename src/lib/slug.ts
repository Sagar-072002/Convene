import { randomBytes } from "node:crypto";

const MAX_SLUG_LENGTH = 60;

/** Turns free text into a readable URL slug: "TechFest 2027!" -> "techfest-2027". */
export function slugify(text: string): string {
  const slug = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, "");
  return slug || "event";
}

/** Short random suffix used to resolve slug collisions: "techfest-2027-a3f9". */
export function randomSlugSuffix(): string {
  return randomBytes(2).toString("hex");
}
