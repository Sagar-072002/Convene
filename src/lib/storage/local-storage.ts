import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import { STORED_FILENAME_PATTERN, UPLOADS_URL_PREFIX } from "./constants";
import type { ImageExtension, StorageProvider } from "./types";

const UPLOAD_DIR = path.resolve(process.cwd(), process.env.UPLOAD_DIR ?? "uploads");

function resolveStoredPath(filename: string): string | null {
  return STORED_FILENAME_PATTERN.test(filename) ? path.join(UPLOAD_DIR, filename) : null;
}

export const localStorageProvider: StorageProvider = {
  async save(data: Buffer, extension: ImageExtension): Promise<string> {
    const filename = `${randomUUID()}.${extension}`;
    await mkdir(UPLOAD_DIR, { recursive: true });
    await writeFile(path.join(UPLOAD_DIR, filename), data);
    return `${UPLOADS_URL_PREFIX}/${filename}`;
  },

  owns(url: string): boolean {
    return url.startsWith(`${UPLOADS_URL_PREFIX}/`) && STORED_FILENAME_PATTERN.test(url.slice(UPLOADS_URL_PREFIX.length + 1));
  },

  async remove(url: string): Promise<void> {
    const filename = url.startsWith(`${UPLOADS_URL_PREFIX}/`) ? url.slice(UPLOADS_URL_PREFIX.length + 1) : "";
    const filePath = resolveStoredPath(filename);
    if (!filePath) return;
    await unlink(filePath).catch(() => undefined);
  },
};

/** Reads a stored file by its public filename; null when the name is invalid or the file is missing. */
export async function readStoredFile(filename: string): Promise<Buffer | null> {
  const filePath = resolveStoredPath(filename);
  if (!filePath) return null;
  return readFile(filePath).catch(() => null);
}
