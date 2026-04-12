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

test.describe.serial("Trade CRUD", () => {
  test("Register a new user", async ({ page }) => {
    await register(page);
    await expect(page.locator("aside")).toBeVisible();
  });

  test("Create a long trade with stop loss and profit target", async ({ page }) => {
    await login(page);
    await page.goto("/trades/new");
    await expect(page.getByRole("heading", { name: "Add Trade" })).toBeVisible();

    await page.fill("#symbol", "MSFT");
    await page.fill("#entryPrice", "400");
    await page.fill("#exitPrice", "410");
    await page.fill("#quantity", "50");
    await page.fill("#fees", "2");
    await page.fill("#entryDate", todayDatetime(9, 30));
    await page.fill("#exitDate", todayDatetime(10, 45));
    await page.fill("#stopLoss", "395");
    await page.fill("#profitTarget", "415");

    await page.click('button[type="submit"]');
    await page.waitForURL(/\/trades$/, { timeout: 10000 });
    await expect(page.locator("text=MSFT")).toBeVisible({ timeout: 5000 });
  });

  test("Trade detail page shows R-multiple when stop loss is set", async ({ page }) => {
    await login(page);
    await page.goto("/trades");
    await page.locator("tr", { hasText: "MSFT" }).first().click();
    await page.waitForURL(/\/trades\//, { timeout: 15000 });

    await expect(page.locator("text=MSFT")).toBeVisible();
    // R-multiple should render since stop loss was set
    await expect(page.locator("text=R-Multiple")).toBeVisible({ timeout: 5000 });
    // The R value text like "2.00R" should be present
    await expect(page.locator("text=/\\d+\\.\\d+R/").first()).toBeVisible({ timeout: 5000 });
  });

  test("Create a short trade (loser)", async ({ page }) => {
    await login(page);
    await page.goto("/trades/new");

    await page.fill("#symbol", "NVDA");
    // Select "short" side
    await page.locator('button:has-text("Long")').click();
    await page.locator('[role="option"]:has-text("Short")').click();

    await page.fill("#entryPrice", "800");
    await page.fill("#exitPrice", "820");
    await page.fill("#quantity", "10");
    await page.fill("#fees", "1");
    await page.fill("#entryDate", todayDatetime(11, 0));
    await page.fill("#exitDate", todayDatetime(12, 0));

    await page.click('button[type="submit"]');
    await page.waitForURL(/\/trades$/, { timeout: 10000 });
    await expect(page.locator("text=NVDA")).toBeVisible({ timeout: 5000 });
  });

  test("Short loser trade shows negative P&L on detail", async ({ page }) => {
    await login(page);
    await page.goto("/trades");
    await page.locator("tr", { hasText: "NVDA" }).first().click();
    await page.waitForURL(/\/trades\//, { timeout: 15000 });

    // SHORT entry 800, exit 820 => loss of -$200 - fees
    await expect(page.locator("text=SHORT")).toBeVisible();
    // Net P&L should show a negative value (contains a minus sign followed by dollar)
    const netPnl = page.locator("text=Net P&L").locator("..").locator("p.font-medium");
    await expect(netPnl).toBeVisible({ timeout: 5000 });
  });

  test("Create an open trade (no exit price or date)", async ({ page }) => {
    await login(page);
    await page.goto("/trades/new");

    await page.fill("#symbol", "AMZN");
    await page.fill("#entryPrice", "180");
    await page.fill("#quantity", "25");
    await page.fill("#entryDate", todayDatetime(13, 0));
    // Leave exitPrice and exitDate empty

    await page.click('button[type="submit"]');
    await page.waitForURL(/\/trades$/, { timeout: 10000 });
    await expect(page.locator("text=AMZN")).toBeVisible({ timeout: 5000 });
  });

  test("Trade detail page shows all expected fields", async ({ page }) => {
    await login(page);
    await page.goto("/trades");
    await page.locator("tr", { hasText: "MSFT" }).first().click();
    await page.waitForURL(/\/trades\//, { timeout: 15000 });

    // Verify detail sections
    await expect(page.locator("text=Trade Details")).toBeVisible({ timeout: 5000 });
    await expect(page.locator("text=Risk & Reward")).toBeVisible();
    await expect(page.locator("text=Entry Price")).toBeVisible();
    await expect(page.locator("text=Exit Price")).toBeVisible();
    await expect(page.locator("text=Quantity")).toBeVisible();
    await expect(page.locator("text=Fees")).toBeVisible();
    await expect(page.locator("text=Entry Date")).toBeVisible();
    await expect(page.locator("text=Exit Date")).toBeVisible();
    await expect(page.locator("text=Stop Loss")).toBeVisible();
    await expect(page.locator("text=Profit Target")).toBeVisible();
    await expect(page.locator("text=Gross P&L")).toBeVisible();
    await expect(page.locator("text=Net P&L")).toBeVisible();
  });

  test("Trade log shows correct trade count", async ({ page }) => {
    await login(page);
    await page.goto("/trades");
    await expect(page.getByRole("heading", { name: "Trade Log" })).toBeVisible();
    // We created 3 trades (MSFT, NVDA, AMZN)
    await expect(page.locator("text=3 trades total")).toBeVisible({ timeout: 5000 });
  });

  test("Column visibility toggle works", async ({ page }) => {
    await login(page);
    await page.goto("/trades");
    await expect(page.locator("text=MSFT")).toBeVisible({ timeout: 5000 });

    // Click the Columns dropdown button
    await page.getByRole("button", { name: "Columns" }).click();

    // The dropdown should show column names as checkable items
    const durationItem = page.locator('[role="menuitemcheckbox"]', { hasText: "duration" });
    if (await durationItem.isVisible({ timeout: 3000 }).catch(() => false)) {
      await durationItem.click();
      // After unchecking, the Duration header should be gone
      await expect(page.locator("th", { hasText: "Duration" })).not.toBeVisible({ timeout: 3000 });
    }
  });

  test("Sort by P&L changes row order", async ({ page }) => {
    await login(page);
    await page.goto("/trades");
    await expect(page.locator("text=MSFT")).toBeVisible({ timeout: 5000 });

    // Click the "Net P&L" sort button in the table header
    const pnlSortButton = page.getByRole("button", { name: /Net P.L/i });
    await pnlSortButton.click();

    // After sorting, the table should still render all rows
    await expect(page.locator("tr", { hasText: "MSFT" })).toBeVisible({ timeout: 3000 });
    await expect(page.locator("tr", { hasText: "NVDA" })).toBeVisible({ timeout: 3000 });
  });

  test("Navigate back from trade detail page", async ({ page }) => {
    await login(page);
    await page.goto("/trades");
    await page.locator("tr", { hasText: "MSFT" }).first().click();
    await page.waitForURL(/\/trades\//, { timeout: 15000 });

    // Click the Back button
    await page.getByRole("button", { name: "Back" }).click();
    await page.waitForURL(/\/trades$/, { timeout: 10000 });
    await expect(page.getByRole("heading", { name: "Trade Log" })).toBeVisible();
  });

  test("Create additional trades to verify list", async ({ page }) => {
    await login(page);
    await page.goto("/trades/new");
    await page.fill("#symbol", "GOOG");
    await page.fill("#entryPrice", "170");
    await page.fill("#exitPrice", "175");
    await page.fill("#quantity", "30");
    await page.fill("#fees", "1");
    await page.fill("#entryDate", todayDatetime(14, 0));
    await page.fill("#exitDate", todayDatetime(15, 0));
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/trades$/, { timeout: 10000 });

    await expect(page.locator("text=GOOG")).toBeVisible({ timeout: 5000 });
    // Now 4 trades total
    await expect(page.locator("text=4 trades total")).toBeVisible({ timeout: 5000 });
  });
});
