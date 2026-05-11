import { asc, eq, inArray } from "drizzle-orm";

import type { Route } from "./+types/c.$id";
import { Chat } from "~/components/chat";
import { DEFAULT_MODEL_ID } from "~/lib/ai/models";
import { requireUser } from "~/lib/auth.server";
import { dbMessageToUIMessage } from "~/lib/chat";
import { db } from "~/lib/db";
import { attachment, conversation, message } from "~/lib/db/schema";

export function meta() {
  return [{ title: "Chat" }];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const session = await requireUser(request);
  const id = params.id;

  const existing = await db.query.conversation.findFirst({
    where: eq(conversation.id, id),
  });
  if (existing && existing.userId !== session.user.id) {
    throw new Response("Not found", { status: 404 });
  }

  const messages = existing
    ? await db.query.message.findMany({
        where: eq(message.conversationId, id),
        orderBy: asc(message.createdAt),
      })
    : [];

  const attachmentsByMessage = new Map<string, typeof attachment.$inferSelect[]>();
  if (messages.length > 0) {
    const rows = await db.query.attachment.findMany({
      where: inArray(
        attachment.messageId,
        messages.map((m) => m.id),
      ),
    });
    for (const row of rows) {
      const list = attachmentsByMessage.get(row.messageId) ?? [];
      list.push(row);
      attachmentsByMessage.set(row.messageId, list);
    }
  }

  return {
    conversationId: id,
    initialMessages: messages.map((m) =>
      dbMessageToUIMessage(m, attachmentsByMessage.get(m.id) ?? []),
    ),
    initialModel: existing?.model ?? DEFAULT_MODEL_ID,
  };
}

export default function ChatRoute({ loaderData }: Route.ComponentProps) {
  return (
    <Chat
      key={loaderData.conversationId}
      conversationId={loaderData.conversationId}
      initialMessages={loaderData.initialMessages}
      initialModel={loaderData.initialModel}
    />
  );
}
