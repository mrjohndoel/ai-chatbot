import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";

export default [
  index("routes/_index.tsx"),
  route("login", "routes/login.tsx"),
  route("register", "routes/register.tsx"),
  route("logout", "routes/logout.tsx"),
  layout("routes/_app.tsx", [
    route("c", "routes/c.tsx"),
    route("c/:id", "routes/c.$id.tsx"),
  ]),
  route("api/auth/*", "routes/api.auth.$.ts"),
  route("api/chat", "routes/api.chat.ts"),
  route("api/conversations/:id", "routes/api.conversations.$id.ts"),
  route("api/upload", "routes/api.upload.ts"),
  route("uploads/*", "routes/uploads.$.ts"),
] satisfies RouteConfig;
