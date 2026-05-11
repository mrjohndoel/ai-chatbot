import { asc, eq } from "drizzle-orm";

import type { Route } from "./+types/c.$id";
import { Chat } from "~/components/chat";
import { DEFAULT_MODEL_ID } from "~/lib/ai/models";
import { requireUser } from "~/lib/auth.server";
import { dbMessageToUIMessage } from "~/lib/chat";
import { db } from "~/lib/db";
import { conversation, message } from "~/lib/db/schema";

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

  return {
    conversationId: id,
    initialMessages: messages.map(dbMessageToUIMessage),
    initialModel: existing?.model ?? DEFAULT_MODEL_ID,
    user: { id: session.user.id, email: session.user.email },
  };
}

export default function ChatRoute({ loaderData }: Route.ComponentProps) {
  return (
    <Chat
      key={loaderData.conversationId}
      conversationId={loaderData.conversationId}
      initialMessages={loaderData.initialMessages}
      initialModel={loaderData.initialModel}
      user={loaderData.user}
    />
  );
}
