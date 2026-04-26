import { expect, test, type Page } from "@playwright/test";

const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;
const gatedCustomSlug = process.env.E2E_GATED_CUSTOM_SLUG;

async function passAgeCheck(page: Page, nextPath: string) {
  await page.goto(`/age-check?next=${encodeURIComponent(nextPath)}`);
  await page.getByRole("button", { name: /yes, i'm 18\+/i }).click();
}

test.describe("authenticated flows", () => {
  test.skip(!email || !password, "E2E_EMAIL and E2E_PASSWORD are required for auth flow tests.");

  test("login, refresh, token pill, next redirect, and logout", async ({ page }) => {
    await passAgeCheck(page, "/login?next=/my-characters");
    await page.getByLabel(/email/i).fill(email!);
    await page.getByLabel(/password/i).fill(password!);
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page).toHaveURL(/\/my-characters/);
    await expect(page.getByRole("link", { name: /my profile/i })).toBeVisible();
    await expect(page.getByText(/tokens/i).first()).toBeVisible();

    await page.goto("/chats");
    await expect(page).toHaveURL(/\/chats/);
    await expect(page.getByRole("heading", { name: /your chats/i })).toBeVisible();

    await page.reload();
    await expect(page).toHaveURL(/\/chats/);

    await page.getByRole("button", { name: /logout/i }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("free-user gated custom chat stays protected", async ({ page }) => {
    test.skip(!gatedCustomSlug, "E2E_GATED_CUSTOM_SLUG is required for gated custom chat coverage.");

    await passAgeCheck(page, "/login?next=/my-characters");
    await page.getByLabel(/email/i).fill(email!);
    await page.getByLabel(/password/i).fill(password!);
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/my-characters/);

    await page.goto(`/chat/custom/${gatedCustomSlug}`);
    await expect(page.getByText(/locked|limit|free plan/i).first()).toBeVisible();
  });
});
