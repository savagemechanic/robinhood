import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";
import os from "os";

const TEST_EMAIL = `e2e-${Date.now()}-${Math.random().toString(36).slice(2)}@test.com`;
const TEST_PASSWORD = "TestPass123!";

async function register(page: any) {
  await page.goto("/register");
  await page.fill("#name", "E2E Tester");
  await page.fill("#email", TEST_EMAIL);
  await page.fill("#password", TEST_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL("/", { timeout: 15000 });
}

async function login(page: any) {
  await page.goto("/login");
  await page.fill("#email", TEST_EMAIL);
  await page.fill("#password", TEST_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL("/", { timeout: 15000 });
}

function createTempCsv(content: string): string {
  const tmpDir = os.tmpdir();
  const filePath = path.join(tmpDir, `e2e-import-${Date.now()}.csv`);
  fs.writeFileSync(filePath, content, "utf-8");
  return filePath;
}

const VALID_CSV = `symbol,side,entryPrice,exitPrice,quantity,fees,entryDate,exitDate
META,long,500,520,20,1,2024-06-01T09:30,2024-06-01T10:30
AAPL,long,190,185,30,1,2024-06-02T10:00,2024-06-02T11:00
TSLA,short,250,240,15,1,2024-06-03T09:00,2024-06-03T10:00`;

const EMPTY_CSV = `symbol,side,entryPrice,exitPrice,quantity,fees,entryDate,exitDate
`;

test.describe.serial("CSV Import", () => {
  let validCsvPath: string;
  let emptyCsvPath: string;

  test.beforeAll(() => {
    validCsvPath = createTempCsv(VALID_CSV);
    emptyCsvPath = createTempCsv(EMPTY_CSV);
  });

  test.afterAll(() => {
    // Clean up temp files
    try { fs.unlinkSync(validCsvPath); } catch {}
    try { fs.unlinkSync(emptyCsvPath); } catch {}
  });

  test("Register a new user", async ({ page }) => {
    await register(page);
    await expect(page.locator("aside")).toBeVisible();
  });

  test("Import page loads with expected elements", async ({ page }) => {
    await login(page);
    await page.goto("/trades/import");
    await expect(page.getByRole("heading", { name: "Import Trades" })).toBeVisible();
    // Broker format selector card should be present
    await expect(page.locator("text=Broker Format")).toBeVisible({ timeout: 5000 });
    // Upload area should be present
    await expect(page.locator("text=Upload CSV")).toBeVisible();
  });

  test("Broker format selector is present and functional", async ({ page }) => {
    await login(page);
    await page.goto("/trades/import");

    // The default format is "Generic CSV"
    await expect(page.locator("text=Generic CSV")).toBeVisible({ timeout: 5000 });

    // Click the select trigger to open the dropdown
    const selectTrigger = page.locator("text=Select your broker").locator("..").locator("button").first();
    await selectTrigger.click();

    // Verify broker options appear
    await expect(page.locator('[role="option"]', { hasText: "Interactive Brokers" })).toBeVisible({ timeout: 3000 });
    await expect(page.locator('[role="option"]', { hasText: "MetaTrader 4/5" })).toBeVisible();

    // Close by pressing Escape
    await page.keyboard.press("Escape");
  });

  test("Upload valid generic CSV via file input", async ({ page }) => {
    await login(page);
    await page.goto("/trades/import");

    // Set the file on the hidden file input
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(validCsvPath);

    // After selecting, file name should be shown
    await expect(page.locator("text=e2e-import-")).toBeVisible({ timeout: 5000 });

    // Click Import button
    await page.getByRole("button", { name: "Import Trades" }).click();

    // Wait for import result
    await expect(page.locator("text=Import Complete")).toBeVisible({ timeout: 15000 });
  });

  test("Import shows success count", async ({ page }) => {
    await login(page);
    await page.goto("/trades/import");

    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(validCsvPath);
    await page.getByRole("button", { name: "Import Trades" }).click();

    // Should show import result with counts
    await expect(page.locator("text=Import Complete")).toBeVisible({ timeout: 15000 });
    // Result text mentions "trades imported" or "skipped"
    await expect(page.locator("text=/\\d+ trades imported/")).toBeVisible({ timeout: 5000 });
  });

  test("Navigate to trade log after import shows imported trades", async ({ page }) => {
    await login(page);
    await page.goto("/trades");
    await expect(page.getByRole("heading", { name: "Trade Log" })).toBeVisible();

    // At least one of the imported symbols should be visible
    const hasMeta = await page.locator("text=META").isVisible().catch(() => false);
    const hasAapl = await page.locator("text=AAPL").isVisible().catch(() => false);
    const hasTsla = await page.locator("text=TSLA").isVisible().catch(() => false);
    expect(hasMeta || hasAapl || hasTsla).toBeTruthy();
  });

  test("View Trades button on import result navigates to trade log", async ({ page }) => {
    await login(page);
    await page.goto("/trades/import");

    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(validCsvPath);
    await page.getByRole("button", { name: "Import Trades" }).click();
    await expect(page.locator("text=Import Complete")).toBeVisible({ timeout: 15000 });

    // Click the "View Trades" button
    await page.getByRole("button", { name: "View Trades" }).click();
    await page.waitForURL(/\/trades/, { timeout: 10000 });
    await expect(page.getByRole("heading", { name: "Trade Log" })).toBeVisible();
  });

  test("Upload empty CSV shows no imports", async ({ page }) => {
    await login(page);
    await page.goto("/trades/import");

    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(emptyCsvPath);
    await page.getByRole("button", { name: "Import Trades" }).click();

    // Should either show an error or show 0 trades imported
    const hasError = await page.locator("text=/error|failed/i").isVisible({ timeout: 10000 }).catch(() => false);
    const hasZeroImport = await page.locator("text=0 trades imported").isVisible({ timeout: 5000 }).catch(() => false);
    expect(hasError || hasZeroImport).toBeTruthy();
  });

  test("Import button is disabled when no file is selected", async ({ page }) => {
    await login(page);
    await page.goto("/trades/import");

    const importButton = page.getByRole("button", { name: "Import Trades" });
    await expect(importButton).toBeDisabled();
  });
});
