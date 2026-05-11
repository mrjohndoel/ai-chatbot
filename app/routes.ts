import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/_index.tsx"),
  route("login", "routes/login.tsx"),
  route("register", "routes/register.tsx"),
  route("logout", "routes/logout.tsx"),
  route("c", "routes/c.tsx"),
  route("c/:id", "routes/c.$id.tsx"),
  route("api/auth/*", "routes/api.auth.$.ts"),
  route("api/chat", "routes/api.chat.ts"),
] satisfies RouteConfig;
