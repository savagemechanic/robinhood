import { test, expect } from "@playwright/test";

const TEST_EMAIL = `e2e-${Date.now()}-${Math.random().toString(36).slice(2)}@test.com`;
const TEST_PASSWORD = "TestPass123!";

async function register(page: any) {
  await page.goto("/register");
  await page.fill("#name", "E2E Tester");
  await page.fill("#email", TEST_EMAIL);
  await page.fill("#password", TEST_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL("/dashboard", { timeout: 25000 });
}

async function login(page: any) {
  await page.goto("/login");
  await page.fill("#email", TEST_EMAIL);
  await page.fill("#password", TEST_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL("/dashboard", { timeout: 25000 });
}

test.describe.serial("Error States", () => {
  test("Register a user for subsequent tests", async ({ page }) => {
    await register(page);
    await expect(page.locator("aside")).toBeVisible();
  });

  test("Trade form: submit without required fields shows error", async ({ page }) => {
    await login(page);
    await page.goto("/trades/new");
    await expect(page.getByRole("heading", { name: "Add Trade" })).toBeVisible();

    // Submit the form without filling any fields
    await page.click('button[type="submit"]');

    // HTML5 validation should prevent submission — the symbol field is required.
    // Check that we're still on the same page (didn't navigate away)
    await expect(page).toHaveURL(/\/trades\/new/, { timeout: 3000 });

    // Try filling only symbol but not other required fields
    await page.fill("#symbol", "TEST");
    await page.click('button[type="submit"]');

    // Still on the page because entryPrice and quantity are also required
    await expect(page).toHaveURL(/\/trades\/new/, { timeout: 3000 });
  });

  test("Trade form: submit with only some required fields shows validation", async ({ page }) => {
    await login(page);
    await page.goto("/trades/new");

    // Fill symbol and entry price but not quantity or dates
    await page.fill("#symbol", "FAIL");
    await page.fill("#entryPrice", "100");

    await page.click('button[type="submit"]');

    // Should stay on the form due to HTML5 required field validation
    await expect(page).toHaveURL(/\/trades\/new/, { timeout: 3000 });
  });

  test("Login with wrong password shows error message", async ({ page }) => {
    await page.goto("/login");
    await page.fill("#email", TEST_EMAIL);
    await page.fill("#password", "WrongPassword999!");

    await page.click('button[type="submit"]');

    // Should show an error message and stay on the login page
    await expect(page.locator("text=/failed|invalid|incorrect|error/i")).toBeVisible({ timeout: 10000 });
    await expect(page).toHaveURL(/\/login/);
  });

  test("Register with existing email shows error message", async ({ page }) => {
    await page.goto("/register");
    await page.fill("#name", "Duplicate User");
    await page.fill("#email", TEST_EMAIL); // same email as already registered
    await page.fill("#password", "AnotherPass123!");

    await page.click('button[type="submit"]');

    // Should show an error about the email already being taken
    await expect(page.locator("text=/already|exists|taken|failed|error/i")).toBeVisible({ timeout: 10000 });
    await expect(page).toHaveURL(/\/register/);
  });

  test("Navigate to nonexistent trade shows 404 or redirects", async ({ page }) => {
    await login(page);
    const fakeId = "00000000-0000-0000-0000-000000000000";
    const response = await page.goto(`/trades/${fakeId}`);

    // The app calls notFound() when trade is not found, which should result in:
    // - A 404 page, OR
    // - A redirect back to /trades
    const url = page.url();
    const status = response?.status();

    const is404 = status === 404;
    const redirectedToTrades = url.includes("/trades") && !url.includes(fakeId);
    const hasNotFoundText = await page.locator("text=/not found|404/i").isVisible({ timeout: 5000 }).catch(() => false);

    expect(is404 || redirectedToTrades || hasNotFoundText).toBeTruthy();
  });

  test("Register with short password shows client-side error", async ({ page }) => {
    await page.goto("/register");
    await page.fill("#name", "Short Pass User");
    await page.fill("#email", "shortpass@test.com");
    await page.fill("#password", "abc"); // less than 8 characters

    await page.click('button[type="submit"]');

    // The form has client-side validation: password.length < 8
    await expect(page.locator("text=/at least 8 characters|too short|error/i")).toBeVisible({ timeout: 5000 });
    await expect(page).toHaveURL(/\/register/);
  });
});
