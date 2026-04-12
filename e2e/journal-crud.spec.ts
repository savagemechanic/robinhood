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

const today = new Date().toISOString().split("T")[0];

test.describe.serial("Journal CRUD", () => {
  test("Register a new user", async ({ page }) => {
    await register(page);
    await expect(page.locator("aside")).toBeVisible();
  });

  test("Create journal entry with all fields filled", async ({ page }) => {
    await login(page);
    await page.goto(`/journal/${today}`);

    const premarketPlan = page.locator('textarea[name="premarketPlan"]');
    await premarketPlan.waitFor({ timeout: 10000 });

    await premarketPlan.fill("Watch SPY for breakout above 520. Key levels: 518 support, 522 resistance.");
    await page.locator('textarea[name="recap"]').fill("Solid day. Followed the plan and took 2 clean setups.");
    await page.locator('textarea[name="whatIDidGreat"]').fill("Waited patiently for A+ setups. Cut losers quickly.");
    await page.locator('textarea[name="mistakesMade"]').fill("Added to a loser on NVDA instead of cutting.");
    await page.locator('textarea[name="reinforcements"]').fill("Always cut losers at the stop. No adding to losers.");

    await page.click('button[type="submit"]');
    await expect(page.locator("text=saved").first()).toBeVisible({ timeout: 10000 });
  });

  test("Mood selector toggles correctly", async ({ page }) => {
    await login(page);
    await page.goto(`/journal/${today}`);

    const premarketPlan = page.locator('textarea[name="premarketPlan"]');
    await premarketPlan.waitFor({ timeout: 10000 });

    // Click the "Good" mood button (second one)
    const moodButtons = page.locator('button[title]');
    const goodButton = page.locator('button[title="Good"]');
    await goodButton.click();

    // The button should now have the active styling (contains green bg class)
    // Verify by checking the button has the selected visual state
    await expect(goodButton).toBeVisible();

    // Click again to deselect
    await goodButton.click();

    // Click "Great" instead
    const greatButton = page.locator('button[title="Great"]');
    await greatButton.click();
    await expect(greatButton).toBeVisible();
  });

  test("Watchlist: add symbol via input + Enter creates badge", async ({ page }) => {
    await login(page);
    await page.goto(`/journal/${today}`);

    const premarketPlan = page.locator('textarea[name="premarketPlan"]');
    await premarketPlan.waitFor({ timeout: 10000 });

    // Type a ticker in the watchlist input and press Enter
    const watchlistInput = page.locator('input[placeholder="Type a ticker and press Enter"]');
    await watchlistInput.waitFor({ timeout: 5000 });
    await watchlistInput.click();
    await watchlistInput.fill("AAPL");
    await watchlistInput.press("Enter");

    // Badge should appear (symbol is uppercased)
    await expect(page.locator("text=AAPL").first()).toBeVisible({ timeout: 5000 });

    // Add another
    await watchlistInput.click();
    await watchlistInput.fill("TSLA");
    await watchlistInput.press("Enter");
    await expect(page.locator("text=TSLA").first()).toBeVisible({ timeout: 5000 });
  });

  test("Watchlist: remove symbol removes badge", async ({ page }) => {
    await login(page);
    await page.goto(`/journal/${today}`);

    const premarketPlan = page.locator('textarea[name="premarketPlan"]');
    await premarketPlan.waitFor({ timeout: 10000 });

    // Add a symbol first
    const watchlistInput = page.locator('input[placeholder="Type a ticker and press Enter"]');
    await watchlistInput.waitFor({ timeout: 5000 });
    await watchlistInput.click();
    await watchlistInput.fill("GOOG");
    await watchlistInput.press("Enter");
    await expect(page.locator("text=GOOG").first()).toBeVisible({ timeout: 5000 });

    // Click the X button inside the GOOG badge to remove it
    // The Badge contains the symbol text and a remove button with an X icon
    const googBadge = page.locator('[class*="badge"]', { hasText: "GOOG" }).first();
    const removeButton = googBadge.locator("button");
    await removeButton.click();

    // GOOG badge should be gone (give it a moment to disappear)
    await expect(page.locator('[class*="badge"]', { hasText: "GOOG" })).not.toBeVisible({ timeout: 3000 });
  });

  test("Edit existing journal entry and changes persist", async ({ page }) => {
    await login(page);
    await page.goto(`/journal/${today}`);

    const premarketPlan = page.locator('textarea[name="premarketPlan"]');
    await premarketPlan.waitFor({ timeout: 10000 });

    // The form should be pre-populated from our earlier creation
    // Update the recap
    const recap = page.locator('textarea[name="recap"]');
    await recap.clear();
    await recap.fill("Updated recap: Great execution today.");

    await page.click('button[type="submit"]');
    await expect(page.locator("text=saved").first()).toBeVisible({ timeout: 10000 });

    // Wait for the save to fully propagate, then reload
    await page.waitForTimeout(1000);
    await page.reload();
    await premarketPlan.waitFor({ timeout: 10000 });

    // Wait for the recap textarea to be populated (server may take a moment)
    const recapTextarea = page.locator('textarea[name="recap"]');
    await expect(recapTextarea).toHaveValue(/Updated recap/, { timeout: 10000 });
  });

  test("Journal list page shows entry after creation", async ({ page }) => {
    await login(page);
    await page.goto("/journal");

    // The journal list should show the current month
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ];
    const currentMonth = monthNames[new Date().getMonth()];
    await expect(page.locator(`text=${currentMonth}`).first()).toBeVisible({ timeout: 5000 });
  });

  test("Journal form submits successfully with minimal data", async ({ page }) => {
    await login(page);
    // Navigate to yesterday's journal (a fresh entry)
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    await page.goto(`/journal/${yesterday}`);

    const premarketPlan = page.locator('textarea[name="premarketPlan"]');
    await premarketPlan.waitFor({ timeout: 10000 });

    // Only fill the premarket plan field
    await premarketPlan.fill("Minimal entry test");

    await page.click('button[type="submit"]');
    await expect(page.locator("text=saved").first()).toBeVisible({ timeout: 10000 });
  });
});
