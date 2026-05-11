# AI Chatbot

A ChatGPT-style web chat application built on React Router v7. Multi-provider
streaming chat with conversation history, image uploads, vision passthrough,
and an optional web-search tool.

## Features

- **Streaming chat** with markdown rendering, code blocks, and a stop button
- **Multi-provider** model registry: OpenAI, Anthropic, OpenRouter, and
  OpenCode Zen (OpenAI-compatible)
- **Email + password auth** via better-auth, with per-user conversation
  ownership enforced at the API layer
- **Conversation history sidebar** with optimistic inline rename and two-step
  delete
- **Image uploads** with vision passthrough to capable models; pluggable
  storage (local filesystem in dev, Vercel Blob in production)
- **Web search** via Tavily, exposed to the model as a tool

## Stack

- [React Router v7](https://reactrouter.com) (framework mode) + Vite + React 19
- TypeScript, Tailwind CSS, Radix-style icons via `lucide-react`
- [Vercel AI SDK](https://sdk.vercel.ai) for streaming and tool calls
- [Drizzle ORM](https://orm.drizzle.team) on Turso (libSQL); local SQLite for dev
- [better-auth](https://better-auth.com) for session-based authentication
- [Playwright](https://playwright.dev) for end-to-end tests

## Quick start

```bash
pnpm install
cp .env.example .env
# Edit .env to set BETTER_AUTH_SECRET (any 32+ char random string) and at
# least one model provider API key (e.g. OPENAI_API_KEY).
pnpm db:migrate
pnpm dev
```

Visit http://localhost:5173, sign up, and start chatting.

## Environment variables

| Variable                | Purpose                                                                                              |
| ----------------------- | ---------------------------------------------------------------------------------------------------- |
| `TURSO_DATABASE_URL`    | libSQL URL. `file:local.db` for local SQLite; `libsql://...` for Turso Cloud                         |
| `TURSO_AUTH_TOKEN`      | Auth token when using Turso Cloud                                                                    |
| `BETTER_AUTH_SECRET`    | Random 32+ char string (`openssl rand -base64 32`)                                                   |
| `BETTER_AUTH_URL`       | Public origin of the deployment (e.g. `http://localhost:5173` in dev)                                |
| `OPENAI_API_KEY`        | OpenAI models (`openai:gpt-4o`, `openai:gpt-4o-mini`, `openai:gpt-4.1`)                              |
| `ANTHROPIC_API_KEY`     | Claude models (`anthropic:claude-opus-4-7`, `claude-sonnet-4-6`, `claude-haiku-4-5-20251001`)        |
| `OPENROUTER_API_KEY`    | OpenRouter (Llama 3.3 70B, DeepSeek, etc.)                                                           |
| `OPENCODE_ZEN_API_KEY`  | OpenCode Zen (OpenAI-compatible)                                                                     |
| `OPENCODE_ZEN_BASE_URL` | Base URL for the Zen endpoint                                                                        |
| `BLOB_READ_WRITE_TOKEN` | Optional. Set to use Vercel Blob for uploads; otherwise files go to `./uploads`                      |
| `UPLOAD_DIR`            | Optional. Overrides the local upload directory                                                       |
| `TAVILY_API_KEY`        | Optional. Enables the `web_search` tool                                                              |

A provider's key is required only when a user selects a model from that
provider; missing keys throw a clear error at request time.

## Scripts

| Script              | What it does                                  |
| ------------------- | --------------------------------------------- |
| `pnpm dev`          | Vite dev server with HMR                      |
| `pnpm build`        | Production build (client + SSR bundles)       |
| `pnpm start`        | Serve the production build                    |
| `pnpm typecheck`    | Generate route types + `tsc --noEmit`         |
| `pnpm lint`         | Biome lint                                    |
| `pnpm format`       | Biome format                                  |
| `pnpm db:generate`  | Generate a new migration from schema diff     |
| `pnpm db:migrate`   | Apply pending migrations                      |
| `pnpm db:push`      | Push schema without writing a migration       |
| `pnpm db:studio`    | Open Drizzle Studio                           |
| `pnpm test:e2e`     | Run Playwright end-to-end tests               |

## Project structure

```
app/
  components/           # React UI (chat, sidebar, markdown, model-picker)
  lib/
    ai/                 # Provider registry, model catalog, tools
    db/                 # Drizzle schema, client, migrate script
    auth.server.ts      # better-auth instance + session helpers
    auth-client.ts      # better-auth React client
    chat.ts             # Message UI <-> DB conversion
    storage.server.ts   # Pluggable file uploads (Vercel Blob / local fs)
  routes/               # React Router v7 route modules
  routes.ts             # Explicit route config
  root.tsx              # HTML shell + Tailwind import
drizzle/                # Generated SQL migrations
tests/e2e/              # Playwright specs
```

## Deployment

The app targets Vercel + Turso:

1. Create a Turso database, copy its URL and auth token into Vercel env vars.
2. Create a Vercel Blob store (optional, but recommended for image uploads in
   production) and set `BLOB_READ_WRITE_TOKEN`.
3. Set `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (your deployment's public URL),
   and at least one model provider API key.
4. Run `pnpm db:migrate` against the Turso database.
5. Deploy.

For a self-hosted setup with a writable filesystem (Fly, Railway, Docker),
leave `BLOB_READ_WRITE_TOKEN` unset and uploads will land under `./uploads`.

## License

MIT.
