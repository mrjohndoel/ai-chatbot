import type { Route } from "./+types/api.upload";
import { requireUser } from "~/lib/auth.server";
import {
  ALLOWED_MIME_TYPES,
  MAX_UPLOAD_BYTES,
  extensionFromMime,
  uploadFile,
} from "~/lib/storage.server";

export async function action({ request }: Route.ActionArgs) {
  await requireUser(request);

  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Missing file" }, { status: 400 });
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return Response.json(
      { error: `Unsupported file type: ${file.type}` },
      { status: 400 },
    );
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return Response.json(
      {
        error: `File too large (max ${Math.round(
          MAX_UPLOAD_BYTES / 1024 / 1024,
        )} MB)`,
      },
      { status: 400 },
    );
  }

  const ext = extensionFromMime(file.type) ?? "bin";
  const filename = `${crypto.randomUUID()}.${ext}`;
  const buffer = await file.arrayBuffer();
  const { url } = await uploadFile(filename, file.type, buffer);

  return Response.json({
    url,
    filename,
    name: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
  });
}
