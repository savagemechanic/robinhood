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

function todayDatetime(hours: number, minutes: number): string {
  const today = new Date().toISOString().split("T")[0];
  return `${today}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

test.describe.serial("Reports Verification", () => {
  test("Register and create trades for report data", async ({ page }) => {
    await register(page);

    // Create a winning trade
    await page.goto("/trades/new");
    await page.fill("#symbol", "AAPL");
    await page.fill("#entryPrice", "190");
    await page.fill("#exitPrice", "195");
    await page.fill("#quantity", "100");
    await page.fill("#fees", "1");
    await page.fill("#entryDate", todayDatetime(9, 30));
    await page.fill("#exitDate", todayDatetime(10, 30));
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/trades$/, { timeout: 10000 });

    // Create a losing trade
    await page.goto("/trades/new");
    await page.fill("#symbol", "TSLA");
    await page.fill("#entryPrice", "250");
    await page.fill("#exitPrice", "245");
    await page.fill("#quantity", "40");
    await page.fill("#fees", "1");
    await page.fill("#entryDate", todayDatetime(11, 0));
    await page.fill("#exitDate", todayDatetime(12, 0));
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/trades$/, { timeout: 10000 });
  });

  test("Reports hub shows all 5 report links", async ({ page }) => {
    await login(page);
    await page.goto("/reports");
    await expect(page.getByRole("heading", { name: "Reports" })).toBeVisible({ timeout: 5000 });

    // All five report types should be present
    await expect(page.locator("text=Symbol").first()).toBeVisible();
    await expect(page.locator("text=Day & Time")).toBeVisible();
    await expect(page.locator("text=Tags").first()).toBeVisible();
    await expect(page.locator("text=Risk").first()).toBeVisible();
    await expect(page.locator("text=Playbook").first()).toBeVisible();

    // Check the description texts to verify proper rendering
    await expect(page.locator("text=P&L breakdown by ticker symbol")).toBeVisible();
    await expect(page.locator("text=Analyze performance by day")).toBeVisible();
  });

  test("Symbol report page loads without error", async ({ page }) => {
    await login(page);
    await page.goto("/reports/symbol");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1, h2").first()).toBeVisible({ timeout: 10000 });
    // Page should not show an error state
    const hasError = await page.locator("text=/error|something went wrong/i").isVisible({ timeout: 2000 }).catch(() => false);
    expect(hasError).toBeFalsy();
  });

  test("Day & Time report page loads without error", async ({ page }) => {
    await login(page);
    await page.goto("/reports/day-time");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1, h2").first()).toBeVisible({ timeout: 10000 });
    const hasError = await page.locator("text=/error|something went wrong/i").isVisible({ timeout: 2000 }).catch(() => false);
    expect(hasError).toBeFalsy();
  });

  test("Tags report page loads without error", async ({ page }) => {
    await login(page);
    await page.goto("/reports/tags");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1, h2").first()).toBeVisible({ timeout: 10000 });
    const hasError = await page.locator("text=/error|something went wrong/i").isVisible({ timeout: 2000 }).catch(() => false);
    expect(hasError).toBeFalsy();
  });

  test("Risk report page loads without error", async ({ page }) => {
    await login(page);
    await page.goto("/reports/risk");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1, h2").first()).toBeVisible({ timeout: 10000 });
    const hasError = await page.locator("text=/error|something went wrong/i").isVisible({ timeout: 2000 }).catch(() => false);
    expect(hasError).toBeFalsy();
  });

  test("Playbook report page loads without error", async ({ page }) => {
    await login(page);
    await page.goto("/reports/playbook");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1, h2").first()).toBeVisible({ timeout: 10000 });
    const hasError = await page.locator("text=/error|something went wrong/i").isVisible({ timeout: 2000 }).catch(() => false);
    expect(hasError).toBeFalsy();
  });
});
