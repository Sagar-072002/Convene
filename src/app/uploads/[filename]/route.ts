import { IMAGE_MIME_BY_EXTENSION } from "@/lib/storage/constants";
import { readStoredFile } from "@/lib/storage/local-storage";
import type { ImageExtension } from "@/lib/storage/types";

interface RouteContext {
  params: Promise<{ filename: string }>;
}

export async function GET(_request: Request, { params }: RouteContext): Promise<Response> {
  const { filename } = await params;
  const data = await readStoredFile(filename);
  if (!data) return new Response("Not found", { status: 404 });

  const extension = filename.split(".").pop() as ImageExtension;
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": IMAGE_MIME_BY_EXTENSION[extension],
      "X-Content-Type-Options": "nosniff",
      // Filenames are random and never reused, so the content is immutable.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
