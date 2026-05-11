import { execSync } from "node:child_process";
import { rmSync } from "node:fs";

export default async function globalSetup() {
  rmSync("test.db", { force: true });
  rmSync("test.db-journal", { force: true });
  execSync("pnpm db:migrate", {
    stdio: "inherit",
    env: { ...process.env, TURSO_DATABASE_URL: "file:test.db" },
  });
}
