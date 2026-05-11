import { useChat, type Message as UIMessage } from "@ai-sdk/react";
import { ArrowUp, Plus, Square, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Form, Link, useNavigate } from "react-router";

import { Markdown } from "./markdown";
import { ModelPicker } from "./model-picker";
import { cn } from "~/lib/utils";

type Props = {
  conversationId: string;
  initialMessages: UIMessage[];
  initialModel: string;
  user: { id: string; email: string };
};

export function Chat({
  conversationId,
  initialMessages,
  initialModel,
  user,
}: Props) {
  const navigate = useNavigate();
  const [modelId, setModelId] = useState(initialModel);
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

  return (
    <main className="flex h-screen flex-col bg-neutral-50 dark:bg-neutral-950">
      <header className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/c")}
            className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 px-2.5 py-1.5 text-sm font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
            aria-label="New chat"
          >
            <Plus className="h-4 w-4" />
            New
          </button>
          <ModelPicker
            value={modelId}
            onChange={setModelId}
            disabled={isLoading}
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
          <User className="h-4 w-4" />
          <span className="hidden sm:inline">{user.email}</span>
          <Form method="post" action="/logout" className="inline">
            <button
              type="submit"
              className="text-sm underline-offset-4 hover:underline"
            >
              Log out
            </button>
          </Form>
        </div>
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

      <div className="border-t border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950">
        <form
          onSubmit={handleSubmit}
          className="mx-auto max-w-3xl px-4 py-4"
        >
          <Composer
            input={input}
            onChange={handleInputChange}
            isLoading={isLoading}
            onStop={stop}
          />
          <p className="mt-2 text-center text-xs text-neutral-500">
            Models can make mistakes. Verify important info.
          </p>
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
  return (
    <div
      className={cn(
        "flex gap-3",
        isUser ? "justify-end" : "justify-start",
      )}
    >
      <div
        className={cn(
          isUser
            ? "max-w-[80%] rounded-2xl bg-neutral-900 px-4 py-2 text-white dark:bg-neutral-100 dark:text-neutral-900"
            : "max-w-full",
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap text-sm">{message.content}</p>
        ) : (
          <Markdown content={message.content} />
        )}
      </div>
    </div>
  );
}

function Composer({
  input,
  onChange,
  isLoading,
  onStop,
}: {
  input: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  isLoading: boolean;
  onStop: () => void;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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
      if (form && input.trim() && !isLoading) {
        form.requestSubmit();
      }
    }
  }

  return (
    <div className="flex items-end gap-2 rounded-2xl border border-neutral-300 bg-white px-3 py-2 shadow-sm focus-within:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:focus-within:border-neutral-100">
      <textarea
        ref={textareaRef}
        value={input}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder="Send a message..."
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
          disabled={!input.trim()}
          aria-label="Send"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900 text-white hover:bg-neutral-800 disabled:opacity-30 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
