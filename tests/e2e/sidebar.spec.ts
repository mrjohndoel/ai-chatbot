import { expect, test } from "@playwright/test";

async function signUp(page: import("@playwright/test").Page, name: string) {
  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
  await page.goto("/register");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: /Create account/i }).click();
  await expect(page).toHaveURL(/\/c\//);
}

async function seedConversation(
  page: import("@playwright/test").Page,
  id: string,
  text: string,
) {
  const res = await page.request.post("/api/chat", {
    data: {
      id,
      modelId: "openai:gpt-4o-mini",
      messages: [{ id: `m-${id}`, role: "user", content: text }],
    },
  });
  expect(res.status()).toBe(200);
}

test("sidebar lists seeded conversations and supports rename", async ({
  page,
}) => {
  await signUp(page, "Sidebar A");
  await seedConversation(page, `sb-${Date.now()}-1`, "first conversation");
  await seedConversation(page, `sb-${Date.now()}-2`, "second conversation");
  await page.reload();

  const first = page.getByRole("link", { name: /first conversation/i });
  const second = page.getByRole("link", { name: /second conversation/i });
  await expect(first).toBeVisible();
  await expect(second).toBeVisible();

  await first.hover();
  await page.getByRole("button", { name: "Rename" }).first().click();
  const input = page.locator("input[value='first conversation']");
  await input.fill("renamed first");
  await input.press("Enter");

  await expect(
    page.getByRole("link", { name: /renamed first/i }),
  ).toBeVisible();
});

test("sidebar delete removes a conversation", async ({ page }) => {
  await signUp(page, "Sidebar B");
  const id = `sb-${Date.now()}-del`;
  await seedConversation(page, id, "to be deleted");
  await page.reload();

  const item = page.getByRole("link", { name: /to be deleted/i });
  await expect(item).toBeVisible();

  await item.hover();
  await page.getByRole("button", { name: "Delete" }).first().click();
  await page.getByRole("button", { name: "Confirm delete" }).click();

  await expect(item).not.toBeVisible();
});

test("visiting another user's conversation returns 404", async ({ browser }) => {
  const id = `iso-${Date.now()}`;

  const ctxA = await browser.newContext();
  const pageA = await ctxA.newPage();
  await signUp(pageA, "Iso A");
  await seedConversation(pageA, id, "private chat");
  await ctxA.close();

  const ctxB = await browser.newContext();
  const pageB = await ctxB.newPage();
  await signUp(pageB, "Iso B");
  const res = await pageB.goto(`/c/${id}`);
  expect(res?.status()).toBe(404);
  await ctxB.close();
});
