import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
};

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
};

export const ALLOWED_MIME_TYPES = Object.keys(EXT_BY_MIME);
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export function mimeFromExtension(filename: string): string | undefined {
  const ext = filename.split(".").pop()?.toLowerCase();
  return ext ? MIME_BY_EXT[ext] : undefined;
}

export function extensionFromMime(mime: string): string | undefined {
  return EXT_BY_MIME[mime];
}

export async function uploadFile(
  filename: string,
  mimeType: string,
  data: ArrayBuffer,
): Promise<{ url: string }> {
  const buffer = Buffer.from(new Uint8Array(data));
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (blobToken) {
    const { put } = await import("@vercel/blob");
    const blob = await put(filename, buffer, {
      access: "public",
      contentType: mimeType,
      token: blobToken,
    });
    return { url: blob.url };
  }

  const dir = process.env.UPLOAD_DIR ?? join(process.cwd(), "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, filename), buffer);
  return { url: `/uploads/${filename}` };
}
