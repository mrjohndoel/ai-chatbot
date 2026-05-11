import { Check, MessageSquare, Pencil, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import {
  Form,
  Link,
  useFetcher,
  useNavigate,
  useParams,
} from "react-router";

import { cn } from "~/lib/utils";

type Conversation = { id: string; title: string };

type Props = {
  conversations: Conversation[];
  user: { name: string; email: string };
};

export function Sidebar({ conversations, user }: Props) {
  const params = useParams();
  const currentId = params.id;

  return (
    <aside className="hidden h-screen w-64 flex-col border-r border-neutral-200 bg-neutral-100 md:flex dark:border-neutral-800 dark:bg-neutral-950">
      <div className="p-3">
        <Link
          to="/c"
          className="flex items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium shadow-sm hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:hover:bg-neutral-800"
        >
          <Plus className="h-4 w-4" />
          New chat
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto px-2 py-1">
        {conversations.length === 0 ? (
          <p className="px-2 py-1.5 text-xs text-neutral-500">
            No conversations yet
          </p>
        ) : (
          <ul className="space-y-0.5">
            {conversations.map((c) => (
              <li key={c.id}>
                <ConversationItem
                  conversation={c}
                  active={c.id === currentId}
                />
              </li>
            ))}
          </ul>
        )}
      </nav>
      <div className="border-t border-neutral-200 p-3 dark:border-neutral-800">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-neutral-500">{user.email}</p>
          </div>
          <Form method="post" action="/logout">
            <button
              type="submit"
              className="text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100"
            >
              Log out
            </button>
          </Form>
        </div>
      </div>
    </aside>
  );
}

function ConversationItem({
  conversation: c,
  active,
}: {
  conversation: Conversation;
  active: boolean;
}) {
  const fetcher = useFetcher();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [draftTitle, setDraftTitle] = useState(c.title);

  const pendingTitle = fetcher.formData?.get("title");
  const displayTitle =
    typeof pendingTitle === "string" ? pendingTitle : c.title;

  const isDeleting =
    fetcher.state !== "idle" && fetcher.formMethod === "DELETE";
  if (isDeleting) return null;

  function startEdit() {
    setDraftTitle(c.title);
    setEditing(true);
  }

  function submitRename(e: React.FormEvent) {
    e.preventDefault();
    const next = draftTitle.trim();
    if (next && next !== c.title) {
      fetcher.submit(
        { title: next },
        {
          method: "PATCH",
          action: `/api/conversations/${c.id}`,
        },
      );
    }
    setEditing(false);
  }

  function doDelete() {
    fetcher.submit(null, {
      method: "DELETE",
      action: `/api/conversations/${c.id}`,
    });
    if (active) navigate("/c");
  }

  if (editing) {
    return (
      <form
        onSubmit={submitRename}
        className="flex items-center gap-1 rounded-md bg-white px-2 py-1.5 dark:bg-neutral-800"
      >
        <input
          // biome-ignore lint/a11y/noAutofocus: focus into rename input is the explicit user intent
          autoFocus
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setEditing(false);
          }}
          className="flex-1 bg-transparent text-sm focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Save"
          className="rounded p-0.5 hover:bg-neutral-200 dark:hover:bg-neutral-700"
        >
          <Check className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="Cancel rename"
          onClick={() => setEditing(false)}
          className="rounded p-0.5 hover:bg-neutral-200 dark:hover:bg-neutral-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </form>
    );
  }

  return (
    <div
      className={cn(
        "group flex items-center gap-1 rounded-md px-2 py-1.5 text-sm hover:bg-neutral-200/60 dark:hover:bg-neutral-800",
        active && "bg-neutral-200/60 dark:bg-neutral-800",
      )}
    >
      <Link
        to={`/c/${c.id}`}
        className="flex min-w-0 flex-1 items-center gap-2"
      >
        <MessageSquare className="h-3.5 w-3.5 flex-shrink-0 text-neutral-500" />
        <span className="truncate">{displayTitle}</span>
      </Link>
      <div className="flex shrink-0 items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100">
        {confirmDelete ? (
          <>
            <button
              type="button"
              onClick={doDelete}
              aria-label="Confirm delete"
              className="rounded p-0.5 text-red-600 hover:bg-neutral-300 dark:hover:bg-neutral-700"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              aria-label="Cancel delete"
              className="rounded p-0.5 hover:bg-neutral-300 dark:hover:bg-neutral-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={startEdit}
              aria-label="Rename"
              className="rounded p-0.5 hover:bg-neutral-300 dark:hover:bg-neutral-700"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label="Delete"
              className="rounded p-0.5 hover:bg-neutral-300 dark:hover:bg-neutral-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
