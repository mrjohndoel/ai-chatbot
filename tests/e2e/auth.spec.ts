import { expect, test } from "@playwright/test";

function uniqueEmail() {
  return `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
}

test("landing page shows login/signup when logged out", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /ChatGPT-style/i }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign up" })).toBeVisible();
});

test("/c redirects unauthenticated users to /login", async ({ page }) => {
  await page.goto("/c");
  await expect(page).toHaveURL(/\/login$/);
});

test("sign up flow lands on chat page with empty state", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Name").fill("Test User");
  await page.getByLabel("Email").fill(uniqueEmail());
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: /Create account/i }).click();

  await expect(page).toHaveURL(/\/c\/[0-9a-f-]+$/);
  await expect(
    page.getByRole("heading", { name: "What can I help with?" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "New chat" })).toBeVisible();
});

test("logout returns user to /login", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Name").fill("Logout User");
  await page.getByLabel("Email").fill(uniqueEmail());
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: /Create account/i }).click();
  await expect(page).toHaveURL(/\/c\//);

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login$/);
});
