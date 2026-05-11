import { Link, redirect } from "react-router";

import type { Route } from "./+types/_index";
import { getSession } from "~/lib/auth.server";

export function meta() {
  return [{ title: "AI Chatbot" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const session = await getSession(request);
  if (session) {
    throw redirect("/c");
  }
  return null;
}

export default function Index() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight">
          ChatGPT-style web app
        </h1>
        <p className="mt-2 text-neutral-600 dark:text-neutral-400">
          A clean, multi-provider chat interface.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/login"
            className="rounded-md bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            Log in
          </Link>
          <Link
            to="/register"
            className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          >
            Sign up
          </Link>
        </div>
      </div>
    </main>
  );
}
