import { redirect } from "react-router";

import type { Route } from "./+types/logout";
import { auth } from "~/lib/auth.server";

export async function action({ request }: Route.ActionArgs) {
  const response = await auth.api.signOut({
    headers: request.headers,
    asResponse: true,
  });
  const headers = new Headers(response.headers);
  headers.set("Location", "/login");
  return new Response(null, { status: 302, headers });
}

export async function loader() {
  return redirect("/");
}
