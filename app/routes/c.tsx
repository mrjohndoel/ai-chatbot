import { redirect } from "react-router";

import type { Route } from "./+types/c";
import { requireUser } from "~/lib/auth.server";

export async function loader({ request }: Route.LoaderArgs) {
  await requireUser(request);
  return redirect(`/c/${crypto.randomUUID()}`);
}
