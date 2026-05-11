import type { Message as UIMessage } from "@ai-sdk/react";

import type { Attachment, Message, MessagePart } from "./db/schema";

export function dbMessageToUIMessage(
  m: Message,
  attachments: Attachment[] = [],
): UIMessage {
  const text = m.parts
    .filter((p): p is Extract<MessagePart, { type: "text" }> => p.type === "text")
    .map((p) => p.text)
    .join("");
  return {
    id: m.id,
    role: m.role as UIMessage["role"],
    content: text,
    createdAt: m.createdAt,
    experimental_attachments: attachments.map((a) => ({
      name: a.filename,
      url: a.storagePath,
      contentType: a.mimeType,
    })),
  };
}
