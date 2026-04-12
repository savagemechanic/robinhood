import { test, expect } from "@playwright/test";

const TEST_EMAIL = `nav-auth-${Date.now()}@test.com`;
const TEST_PASSWORD = "TestPass123!";

async function register(page: any) {
  await page.goto("/register");
  await page.fill("#name", "Nav Auth Tester");
  await page.fill("#email", TEST_EMAIL);
  await page.fill("#password", TEST_PASSWORD);
  await page.click('button[type="submit"]');
}

async function login(page: any) {
  await page.goto("/login");
  await page.fill("#email", TEST_EMAIL);
  await page.fill("#password", TEST_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL("/dashboard", { timeout: 25000 });
}

test.describe.serial("Navigation & Auth Redirects", () => {
  // ─── REQUIREMENT 1: Post-auth redirects to dashboard, not landing page ───

  test("register redirects to /dashboard, not landing page", async ({ page }) => {
    await register(page);
    await page.waitForURL("/dashboard", { timeout: 25000 });
    await expect(page.locator("aside")).toBeVisible({ timeout: 10000 });
    await expect(
      page.getByRole("heading", { name: "Dashboard" })
    ).toBeVisible({ timeout: 10000 });
  });

  test("login redirects to /dashboard, not landing page", async ({ page }) => {
    await login(page);
    await expect(page.locator("aside")).toBeVisible({ timeout: 10000 });
    await expect(
      page.getByRole("heading", { name: "Dashboard" })
    ).toBeVisible({ timeout: 10000 });
  });

  // ─── REQUIREMENT 2: Sidebar logo links to landing page ───

  test("sidebar logo links to landing page", async ({ page }) => {
    await login(page);

    // The brand section in the sidebar should be a link to "/"
    const logoLink = page.locator('aside a[href="/"]').filter({ hasText: "Robinhood" });
    await expect(logoLink).toBeVisible({ timeout: 10000 });
  });

  // ─── REQUIREMENT 3: Landing page navbar is auth-aware ───

  test("landing page shows Sign In and Get Started when not signed in", async ({
    browser,
  }) => {
    // Use a fresh context with no cookies
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto("/");
    await expect(page.getByRole("link", { name: "Sign In" })).toBeVisible({
      timeout: 10000,
    });
    await expect(
      page.getByRole("link", { name: "Get Started" })
    ).toBeVisible();

    // Should NOT show "Go to Dashboard"
    await expect(
      page.getByRole("link", { name: "Go to Dashboard" })
    ).not.toBeVisible();

    await context.close();
  });

  test("landing page shows Go to Dashboard when signed in", async ({
    page,
  }) => {
    await login(page);

    // Navigate to landing page
    await page.goto("/");
    await expect(
      page.getByRole("link", { name: "Go to Dashboard" })
    ).toBeVisible({ timeout: 10000 });

    // Should NOT show "Sign In" or "Get Started"
    await expect(
      page.getByRole("link", { name: "Sign In" })
    ).not.toBeVisible();
    await expect(
      page.getByRole("link", { name: "Get Started" })
    ).not.toBeVisible();
  });

  test("Go to Dashboard link navigates to /dashboard", async ({ page }) => {
    await login(page);

    await page.goto("/");
    await page
      .getByRole("link", { name: "Go to Dashboard" })
      .click();
    await page.waitForURL("/dashboard", { timeout: 10000 });
    await expect(page.locator("aside")).toBeVisible();
  });
});
