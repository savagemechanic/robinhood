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

test.describe.serial("Playbook Lifecycle", () => {
  test("Register a new user", async ({ page }) => {
    await register(page);
    await expect(page.locator("aside")).toBeVisible();
  });

  test("Create playbook with all fields", async ({ page }) => {
    await login(page);
    await page.goto("/playbooks/new");

    await page.fill("#name", "Breakout Scalp");
    await page.fill("#description", "Breakout above key resistance with high volume confirmation.");
    await page.fill("#entryCriteria", "Price breaks above prior day high with 2x average volume.");
    await page.fill("#exitRules", "Trail stop at 1 ATR. Take 50% at 2R, rest at 3R.");
    await page.fill("#positionSizing", "Risk 1% of account per trade. Max 2 positions at once.");
    await page.fill("#riskRules", "Stop loss at entry candle low. Max daily loss $500.");

    await page.click('button[type="submit"]');
    await page.waitForURL(/\/playbooks/, { timeout: 15000 });
  });

  test("Playbook appears in list", async ({ page }) => {
    await login(page);
    await page.goto("/playbooks");
    await expect(page.getByRole("heading", { name: "Playbooks" })).toBeVisible();
    await expect(page.locator("text=Breakout Scalp").first()).toBeVisible({ timeout: 10000 });
  });

  test("View playbook detail shows all sections", async ({ page }) => {
    await login(page);
    await page.goto("/playbooks");

    // Click on the playbook link
    await page.locator("a", { hasText: "Breakout Scalp" }).click();
    await page.waitForURL(/\/playbooks\//, { timeout: 15000 });

    // Verify all sections are visible on detail page
    await expect(page.locator("text=Breakout Scalp").first()).toBeVisible({ timeout: 5000 });
    await expect(page.locator("text=Description").first()).toBeVisible();
    await expect(page.locator("text=Entry Criteria").first()).toBeVisible();
    await expect(page.locator("text=Exit Rules").first()).toBeVisible();
    await expect(page.locator("text=Position Sizing").first()).toBeVisible();
    await expect(page.locator("text=Risk Rules").first()).toBeVisible();

    // Check the actual content is rendered
    await expect(page.locator("text=prior day high").first()).toBeVisible();
    await expect(page.locator("text=Trail stop").first()).toBeVisible();
  });

  test("Edit playbook and changes are saved", async ({ page }) => {
    await login(page);
    await page.goto("/playbooks");
    await page.locator("a", { hasText: "Breakout Scalp" }).click();
    await page.waitForURL(/\/playbooks\//, { timeout: 15000 });

    // Click the Edit button
    await page.getByRole("link", { name: "Edit" }).click();
    await page.waitForURL(/\/edit$/, { timeout: 15000 });

    // Update the description
    const descField = page.locator("#description");
    await descField.clear();
    await descField.fill("Updated: momentum breakout with volume confirmation above VWAP.");

    await page.click('button[type="submit"]');
    await page.waitForURL(/\/playbooks$/, { timeout: 15000 });

    // Navigate back to the playbook detail to verify the change
    await page.locator("a", { hasText: "Breakout Scalp" }).click();
    await page.waitForURL(/\/playbooks\//, { timeout: 15000 });
    await expect(page.locator("text=momentum breakout")).toBeVisible({ timeout: 5000 });
  });

  test("Create second playbook and both are visible", async ({ page }) => {
    await login(page);
    await page.goto("/playbooks/new");

    await page.fill("#name", "Mean Reversion");
    await page.fill("#description", "Fade extended moves at key support/resistance levels.");
    await page.fill("#entryCriteria", "RSI > 70 at major resistance, or RSI < 30 at major support.");

    await page.click('button[type="submit"]');
    await page.waitForURL(/\/playbooks/, { timeout: 15000 });

    // Both playbooks should be visible in the list
    await expect(page.locator("text=Breakout Scalp")).toBeVisible({ timeout: 5000 });
    await expect(page.locator("text=Mean Reversion")).toBeVisible({ timeout: 5000 });
  });

  test("Delete playbook with confirmation dialog", async ({ page }) => {
    await login(page);
    await page.goto("/playbooks");

    // Navigate to the "Mean Reversion" playbook detail
    await page.locator("a", { hasText: "Mean Reversion" }).click();
    await page.waitForURL(/\/playbooks\//, { timeout: 15000 });

    // Click the Delete button to open confirmation dialog
    await page.getByRole("button", { name: "Delete" }).click();

    // The dialog should appear with the confirmation text
    await expect(page.locator("text=Delete Playbook")).toBeVisible({ timeout: 3000 });
    await expect(page.locator("text=Are you sure")).toBeVisible();

    // Confirm deletion
    const confirmDeleteButton = page.locator('[role="dialog"]').getByRole("button", { name: "Delete" });
    await confirmDeleteButton.click();

    // Should redirect back to the playbooks list
    await page.waitForURL(/\/playbooks$/, { timeout: 15000 });

    // Mean Reversion should be gone
    await expect(page.locator("text=Mean Reversion")).not.toBeVisible({ timeout: 5000 });
    // Breakout Scalp should still exist
    await expect(page.locator("text=Breakout Scalp")).toBeVisible();
  });
});
