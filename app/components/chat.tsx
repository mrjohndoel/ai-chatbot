import { useChat, type Message as UIMessage } from "@ai-sdk/react";
import { ArrowUp, Paperclip, Square, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Markdown } from "./markdown";
import { ModelPicker } from "./model-picker";
import { cn } from "~/lib/utils";

type PendingAttachment = {
  name: string;
  url: string;
  contentType: string;
};

type Props = {
  conversationId: string;
  initialMessages: UIMessage[];
  initialModel: string;
};

export function Chat({
  conversationId,
  initialMessages,
  initialModel,
}: Props) {
  const [modelId, setModelId] = useState(initialModel);
  const [attachments, setAttachments] = useState<PendingAttachment[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    stop,
    error,
  } = useChat({
    api: "/api/chat",
    id: conversationId,
    initialMessages,
    experimental_prepareRequestBody: ({ messages, id }) => ({
      id,
      messages,
      modelId,
    }),
  });

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages]);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!input.trim() && attachments.length === 0) return;
    handleSubmit(e, {
      experimental_attachments: attachments.length > 0 ? attachments : undefined,
    });
    setAttachments([]);
  }

  return (
    <main className="flex h-full flex-col bg-white dark:bg-neutral-900">
      <header className="flex items-center border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
        <ModelPicker
          value={modelId}
          onChange={setModelId}
          disabled={isLoading}
        />
      </header>

      <div
        ref={scrollerRef}
        className="flex-1 overflow-y-auto"
        aria-live="polite"
      >
        <div className="mx-auto max-w-3xl px-4 py-6">
          {messages.length === 0 ? (
            <EmptyState />
          ) : (
            <ul className="space-y-6">
              {messages.map((m) => (
                <li key={m.id}>
                  <MessageBubble message={m} />
                </li>
              ))}
            </ul>
          )}
          {error ? (
            <p className="mt-6 text-sm text-red-600 dark:text-red-400">
              {error.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="border-t border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
        <form onSubmit={onSubmit} className="mx-auto max-w-3xl px-4 py-4">
          <Composer
            input={input}
            onChange={handleInputChange}
            isLoading={isLoading}
            onStop={stop}
            attachments={attachments}
            onAttach={(a) => {
              setUploadError(null);
              setAttachments((prev) => [...prev, a]);
            }}
            onRemoveAttachment={(url) =>
              setAttachments((prev) => prev.filter((a) => a.url !== url))
            }
            onUploadError={setUploadError}
          />
          {uploadError ? (
            <p className="mt-2 text-center text-xs text-red-600 dark:text-red-400">
              {uploadError}
            </p>
          ) : (
            <p className="mt-2 text-center text-xs text-neutral-500">
              Models can make mistakes. Verify important info.
            </p>
          )}
        </form>
      </div>
    </main>
  );
}

function EmptyState() {
  return (
    <div className="flex h-full min-h-[60vh] flex-col items-center justify-center text-center">
      <h1 className="text-2xl font-semibold tracking-tight">
        What can I help with?
      </h1>
      <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
        Pick a model and start chatting.
      </p>
    </div>
  );
}

function MessageBubble({ message }: { message: UIMessage }) {
  const isUser = message.role === "user";
  const attachments = message.experimental_attachments ?? [];
  return (
    <div
      className={cn("flex gap-3", isUser ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          isUser ? "max-w-[80%]" : "max-w-full",
          "flex flex-col gap-2",
          isUser && "items-end",
        )}
      >
        {attachments.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {attachments.map((a) => (
              <a
                key={a.url}
                href={a.url}
                target="_blank"
                rel="noreferrer"
                className="block overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-800"
              >
                {/* biome-ignore lint/a11y/useAltText: name may be absent; fall back to filename */}
                <img
                  src={a.url}
                  alt={a.name ?? "attachment"}
                  className="max-h-48 w-auto"
                />
              </a>
            ))}
          </div>
        ) : null}
        {message.content ? (
          <div
            className={cn(
              isUser
                ? "rounded-2xl bg-neutral-900 px-4 py-2 text-white dark:bg-neutral-100 dark:text-neutral-900"
                : "",
            )}
          >
            {isUser ? (
              <p className="whitespace-pre-wrap text-sm">{message.content}</p>
            ) : (
              <Markdown content={message.content} />
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Composer({
  input,
  onChange,
  isLoading,
  onStop,
  attachments,
  onAttach,
  onRemoveAttachment,
  onUploadError,
}: {
  input: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  isLoading: boolean;
  onStop: () => void;
  attachments: PendingAttachment[];
  onAttach: (a: PendingAttachment) => void;
  onRemoveAttachment: (url: string) => void;
  onUploadError: (msg: string | null) => void;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`;
  }, [input]);

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const form = e.currentTarget.form;
      const canSubmit = (input.trim() || attachments.length > 0) && !isLoading;
      if (form && canSubmit) {
        form.requestSubmit();
      }
    }
  }

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    onUploadError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        onUploadError(data.error ?? `Upload failed (${res.status})`);
        return;
      }
      onAttach({ name: data.name, url: data.url, contentType: data.mimeType });
    } catch (err) {
      onUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  const canSend = !isLoading && (input.trim() || attachments.length > 0);

  return (
    <div className="rounded-2xl border border-neutral-300 bg-white px-3 py-2 shadow-sm focus-within:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:focus-within:border-neutral-100">
      {attachments.length > 0 ? (
        <div className="mb-2 flex flex-wrap gap-2">
          {attachments.map((a) => (
            <div key={a.url} className="relative">
              <img
                src={a.url}
                alt={a.name}
                className="h-14 w-14 rounded-md object-cover"
              />
              <button
                type="button"
                onClick={() => onRemoveAttachment(a.url)}
                aria-label={`Remove ${a.name}`}
                className="absolute -right-1.5 -top-1.5 rounded-full bg-neutral-900 p-0.5 text-white dark:bg-neutral-100 dark:text-neutral-900"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
      <div className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={onFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || isLoading}
          aria-label="Attach image"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 disabled:opacity-50 dark:hover:bg-neutral-800"
        >
          <Paperclip className="h-4 w-4" />
        </button>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={onChange}
          onKeyDown={onKeyDown}
          placeholder={uploading ? "Uploading..." : "Send a message..."}
          rows={1}
          className="flex-1 resize-none bg-transparent py-1.5 text-sm focus:outline-none"
          disabled={isLoading}
        />
        {isLoading ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Stop"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            <Square className="h-4 w-4" fill="currentColor" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!canSend}
            aria-label="Send"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900 text-white hover:bg-neutral-800 disabled:opacity-30 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
