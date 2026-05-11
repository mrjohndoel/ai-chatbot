import { and, eq } from "drizzle-orm";

import type { Route } from "./+types/api.conversations.$id";
import { requireUser } from "~/lib/auth.server";
import { db } from "~/lib/db";
import { conversation } from "~/lib/db/schema";

export async function action({ request, params }: Route.ActionArgs) {
  const session = await requireUser(request);
  const id = params.id;

  const existing = await db.query.conversation.findFirst({
    where: and(
      eq(conversation.id, id),
      eq(conversation.userId, session.user.id),
    ),
  });
  if (!existing) {
    return new Response("Not found", { status: 404 });
  }

  if (request.method === "DELETE") {
    await db.delete(conversation).where(eq(conversation.id, id));
    return Response.json({ ok: true });
  }

  if (request.method === "PATCH" || request.method === "POST") {
    const formData = await request.formData();
    const raw = formData.get("title");
    if (typeof raw !== "string" || raw.trim().length === 0) {
      return Response.json({ error: "Invalid title" }, { status: 400 });
    }
    const title = raw.trim().slice(0, 200);
    await db
      .update(conversation)
      .set({ title, updatedAt: new Date() })
      .where(eq(conversation.id, id));
    return Response.json({ ok: true, title });
  }

  return new Response("Method not allowed", { status: 405 });
}
