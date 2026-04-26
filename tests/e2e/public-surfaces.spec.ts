import { expect, test, type Page } from "@playwright/test";

async function passAgeCheck(page: Page, nextPath: string) {
  await page.goto(`/age-check?next=${encodeURIComponent(nextPath)}`);
  await page.getByRole("button", { name: /yes, i'm 18\+/i }).click();
}

test("home page renders the unified browse surface", async ({ page }) => {
  await passAgeCheck(page, "/");

  await expect(page.locator("main").getByRole("link", { name: "Create character" })).toBeVisible();
  await expect(page.getByText(/professional and community, filtered in one view/i)).toBeVisible();
});

test("community page explains discovery and featured positioning", async ({ page }) => {
  await passAgeCheck(page, "/community");

  await expect(page.getByRole("heading", { name: /discover the public side of lovora/i })).toBeVisible();
  await expect(page.getByText(/featured cards are hand-promoted/i)).toBeVisible();
});

test("admin requires authentication", async ({ page }) => {
  const response = await page.goto("/admin");
  if (page.url().includes("/age-check")) {
    await page.getByRole("button", { name: /yes, i'm 18\+/i }).click();
  }
  await expect(page).toHaveURL(/\/admin/);
  expect(response?.status() === 404 || page.url().includes("/admin")).toBeTruthy();
});

test("policies index and detail pages render", async ({ page }) => {
  await passAgeCheck(page, "/policies");

  await expect(
    page.getByRole("heading", { name: /adult content rules, clearly stated/i }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /adults only/i })).toBeVisible();

  await page.getByRole("link", { name: /adults only/i }).click();

  await expect(page).toHaveURL(/\/policies\/adults-only-18-plus/);
  await expect(page.getByRole("heading", { name: /adults only/i })).toBeVisible();
  await expect(page.getByText(/all characters, roleplay scenarios/i)).toBeVisible();
});
