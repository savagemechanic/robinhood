import { test, expect } from "@playwright/test";

const BASE = "https://robinhood-flax.vercel.app";
const TEST_EMAIL = `prod-smoke-${Date.now()}-${Math.random().toString(36).slice(2)}@test.com`;
const TEST_PASSWORD = "TestPass123!";

async function register(page: any) {
  await page.goto(`${BASE}/register`);
  await page.fill("#name", "Prod Smoke Tester");
  await page.fill("#email", TEST_EMAIL);
  await page.fill("#password", TEST_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL(`${BASE}/dashboard`, { timeout: 20000 });
}

async function login(page: any) {
  await page.goto(`${BASE}/login`);
  await page.fill("#email", TEST_EMAIL);
  await page.fill("#password", TEST_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL(`${BASE}/dashboard`, { timeout: 20000 });
}

test.describe.serial("Production Smoke Tests — robinhood-flax.vercel.app", () => {
  test("1. Register page loads", async ({ page }) => {
    await page.goto(`${BASE}/register`);
    await expect(page.locator("#name")).toBeVisible({ timeout: 10000 });
    await expect(page.locator("#email")).toBeVisible();
    await expect(page.locator("#password")).toBeVisible();
  });

  test("2. Register a new account", async ({ page }) => {
    await register(page);
    await expect(page.locator("aside")).toBeVisible({ timeout: 10000 });
  });

  test("3. Login with credentials", async ({ page }) => {
    await login(page);
    await expect(page.locator("aside")).toBeVisible({ timeout: 10000 });
  });

  test("4. Dashboard loads", async ({ page }) => {
    await login(page);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible({ timeout: 10000 });
  });

  test("5. Create a trade", async ({ page }) => {
    await login(page);
    await page.goto(`${BASE}/trades/new`);
    await page.fill("#symbol", "AAPL");
    await page.fill("#entryPrice", "150");
    await page.fill("#exitPrice", "155");
    await page.fill("#quantity", "100");
    await page.fill("#fees", "1");
    const today = new Date().toISOString().split("T")[0];
    await page.fill("#entryDate", `${today}T09:30`);
    await page.fill("#exitDate", `${today}T10:30`);
    await page.click('button[type="submit"]');
    await page.waitForURL(new RegExp(`${BASE}/trades`), { timeout: 15000 });
    await expect(page.locator("text=AAPL")).toBeVisible({ timeout: 10000 });
  });

  test("6. Trade log shows trade", async ({ page }) => {
    await login(page);
    await page.goto(`${BASE}/trades`);
    await expect(page.getByRole("heading", { name: "Trade Log" })).toBeVisible({ timeout: 10000 });
    await expect(page.locator("text=AAPL")).toBeVisible({ timeout: 10000 });
  });

  test("7. All pages load without 500 errors", async ({ page }) => {
    await login(page);
    const pages = [
      "/trades", "/trades/new", "/trades/import",
      "/calendar", "/journal", "/playbooks", "/reports",
      "/notebook", "/progress", "/accounts", "/settings",
    ];
    for (const p of pages) {
      const response = await page.goto(`${BASE}${p}`);
      expect(response?.status()).toBeLessThan(500);
    }
  });

  test("8. Reports sub-pages load", async ({ page }) => {
    await login(page);
    const reportPages = ["/reports/symbol", "/reports/day-time", "/reports/tags", "/reports/risk", "/reports/playbook"];
    for (const p of reportPages) {
      const response = await page.goto(`${BASE}${p}`);
      expect(response?.status()).toBeLessThan(500);
    }
  });

  test("9. Create journal entry", async ({ page }) => {
    await login(page);
    const today = new Date().toISOString().split("T")[0];
    await page.goto(`${BASE}/journal/${today}`);
    const recap = page.locator('textarea[name="recap"]');
    await recap.waitFor({ timeout: 10000 });
    await recap.fill("Production smoke test journal entry");
    await page.click('button[type="submit"]');
    await expect(page.getByText("Journal entry saved successfully")).toBeVisible({ timeout: 10000 });
  });

  test("10. Create notebook", async ({ page }) => {
    await login(page);
    await page.goto(`${BASE}/notebook/new`);
    const title = page.locator("#notebook-title");
    await title.waitFor({ timeout: 10000 });
    await title.fill("Prod Smoke Test Note");
    await page.getByRole("button", { name: "Create Note" }).click();
    await page.waitForURL(new RegExp(`${BASE}/notebook`), { timeout: 15000 });
  });

  test("11. Create playbook", async ({ page }) => {
    await login(page);
    await page.goto(`${BASE}/playbooks/new`);
    await page.fill('input[name="name"]', "Smoke Test Playbook");
    await page.click('button[type="submit"]');
    await page.waitForURL(new RegExp(`${BASE}/playbooks`), { timeout: 15000 });
  });

  test("12. Create account", async ({ page }) => {
    await login(page);
    await page.goto(`${BASE}/accounts/new`);
    await page.fill('input[name="name"]', "Smoke Test Account");
    await page.fill('input[name="broker"]', "Test Broker");
    await page.fill('input[name="initialBalance"]', "10000");
    await page.click('button[type="submit"]');
    await page.waitForURL(new RegExp(`${BASE}/accounts`), { timeout: 15000 });
  });

  test("13. Auth guard redirects unauthenticated", async ({ page }) => {
    await page.context().clearCookies();
    await page.goto(`${BASE}/trades`);
    await page.waitForURL(new RegExp(`${BASE}/login`), { timeout: 10000 });
  });
});
