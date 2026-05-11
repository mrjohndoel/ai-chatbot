import { desc, eq } from "drizzle-orm";
import { Outlet } from "react-router";

import type { Route } from "./+types/_app";
import { Sidebar } from "~/components/sidebar";
import { requireUser } from "~/lib/auth.server";
import { db } from "~/lib/db";
import { conversation } from "~/lib/db/schema";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await requireUser(request);
  const conversations = await db.query.conversation.findMany({
    where: eq(conversation.userId, session.user.id),
    orderBy: desc(conversation.updatedAt),
    columns: { id: true, title: true },
  });
  return {
    conversations,
    user: {
      name: session.user.name,
      email: session.user.email,
    },
  };
}

export default function AppLayout({ loaderData }: Route.ComponentProps) {
  return (
    <div className="flex h-screen bg-white dark:bg-neutral-900">
      <Sidebar
        conversations={loaderData.conversations}
        user={loaderData.user}
      />
      <div className="flex-1 overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
}
