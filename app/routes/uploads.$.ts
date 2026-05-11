import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";

import type { Route } from "./+types/uploads.$";
import { mimeFromExtension } from "~/lib/storage.server";

const NAME_PATTERN = /^[a-zA-Z0-9._-]+$/;

export async function loader({ params }: Route.LoaderArgs) {
  const name = params["*"];
  if (!name || !NAME_PATTERN.test(name)) {
    throw new Response("Not found", { status: 404 });
  }

  const dir = process.env.UPLOAD_DIR ?? join(process.cwd(), "uploads");
  const filepath = join(dir, name);

  let size: number;
  try {
    const info = await stat(filepath);
    if (!info.isFile()) throw new Error("Not a file");
    size = info.size;
  } catch {
    throw new Response("Not found", { status: 404 });
  }

  const contentType = mimeFromExtension(name) ?? "application/octet-stream";
  const nodeStream = createReadStream(filepath);
  const webStream = Readable.toWeb(nodeStream) as unknown as ReadableStream;

  return new Response(webStream, {
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(size),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
