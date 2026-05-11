import { convertToCoreMessages, streamText, type Message as UIMessage } from "ai";
import { and, eq } from "drizzle-orm";

import type { Route } from "./+types/api.chat";
import { isKnownModel } from "~/lib/ai/models";
import { getModel } from "~/lib/ai/providers.server";
import { webSearch } from "~/lib/ai/tools/web-search.server";
import { requireUser } from "~/lib/auth.server";
import { db } from "~/lib/db";
import { attachment, conversation, message } from "~/lib/db/schema";

type ChatRequestBody = {
  id: string;
  messages: UIMessage[];
  modelId: string;
};

export async function action({ request }: Route.ActionArgs) {
  const session = await requireUser(request);
  const userId = session.user.id;

  const body = (await request.json()) as Partial<ChatRequestBody>;
  const { id, messages, modelId } = body;

  if (!id || !messages || !modelId) {
    return Response.json(
      { error: "Missing id, messages, or modelId" },
      { status: 400 },
    );
  }
  if (!isKnownModel(modelId)) {
    return Response.json({ error: `Unknown model: ${modelId}` }, { status: 400 });
  }

  const lastMessage = messages[messages.length - 1];
  if (!lastMessage || lastMessage.role !== "user") {
    return Response.json(
      { error: "Last message must be from the user" },
      { status: 400 },
    );
  }

  const existing = await db.query.conversation.findFirst({
    where: eq(conversation.id, id),
  });
  if (existing && existing.userId !== userId) {
    return new Response("Not found", { status: 404 });
  }

  const now = new Date();
  if (!existing) {
    await db.insert(conversation).values({
      id,
      userId,
      title: lastMessage.content.slice(0, 80) || "New chat",
      model: modelId,
      createdAt: now,
      updatedAt: now,
    });
  } else {
    await db
      .update(conversation)
      .set({ model: modelId, updatedAt: now })
      .where(eq(conversation.id, id));
  }

  await db.insert(message).values({
    id: lastMessage.id,
    conversationId: id,
    role: "user",
    parts: [{ type: "text", text: lastMessage.content }],
    createdAt: now,
  });

  const attachments = lastMessage.experimental_attachments ?? [];
  if (attachments.length > 0) {
    await db.insert(attachment).values(
      attachments.map((a) => ({
        id: crypto.randomUUID(),
        messageId: lastMessage.id,
        filename: a.name ?? "unnamed",
        mimeType: a.contentType ?? "application/octet-stream",
        sizeBytes: 0,
        storagePath: a.url,
        createdAt: now,
      })),
    );
  }

  const origin = new URL(request.url).origin;
  const messagesForModel = messages.map((m) => ({
    ...m,
    experimental_attachments: m.experimental_attachments?.map((a) => ({
      ...a,
      url: a.url.startsWith("/") ? `${origin}${a.url}` : a.url,
    })),
  }));

  const tools = process.env.TAVILY_API_KEY ? { web_search: webSearch } : undefined;

  const result = streamText({
    model: getModel(modelId),
    messages: convertToCoreMessages(messagesForModel),
    tools,
    maxSteps: tools ? 5 : 1,
    onFinish: async ({ text, response }) => {
      const assistantId = response.messages[0]?.id ?? crypto.randomUUID();
      await db.insert(message).values({
        id: assistantId,
        conversationId: id,
        role: "assistant",
        parts: [{ type: "text", text }],
        createdAt: new Date(),
      });
      await db
        .update(conversation)
        .set({ updatedAt: new Date() })
        .where(and(eq(conversation.id, id), eq(conversation.userId, userId)));
    },
  });

  return result.toDataStreamResponse();
}
