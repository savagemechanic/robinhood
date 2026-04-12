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

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

test.describe.serial("Calendar Interactions", () => {
  test("Register a new user", async ({ page }) => {
    await register(page);
    await expect(page.locator("aside")).toBeVisible();
  });

  test("Calendar page loads with heading and month view", async ({ page }) => {
    await login(page);
    await page.goto("/calendar");
    await expect(page.getByRole("heading", { name: "Calendar" })).toBeVisible({ timeout: 5000 });

    // Monthly tab should be default/selected
    await expect(page.getByRole("tab", { name: "Monthly" })).toBeVisible({ timeout: 5000 });
    await expect(page.getByRole("tab", { name: "Yearly" })).toBeVisible();

    // The current month name should be displayed
    const currentMonth = MONTH_NAMES[new Date().getMonth()];
    await expect(page.locator(`text=${currentMonth}`).first()).toBeVisible({ timeout: 5000 });
  });

  test("Calendar shows weekday headers", async ({ page }) => {
    await login(page);
    await page.goto("/calendar");
    await expect(page.getByRole("heading", { name: "Calendar" })).toBeVisible({ timeout: 5000 });

    // The month grid should show weekday headers
    const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri"];
    for (const day of weekdays) {
      await expect(page.locator(`text=${day}`).first()).toBeVisible({ timeout: 3000 });
    }
  });

  test("Month navigation: click previous month", async ({ page }) => {
    await login(page);
    await page.goto("/calendar");
    await expect(page.getByRole("heading", { name: "Calendar" })).toBeVisible({ timeout: 5000 });

    const currentMonth = new Date().getMonth();
    const currentMonthName = MONTH_NAMES[currentMonth];

    // Click the previous month button (ChevronLeft)
    // The month navigation has: [prev button] [month heading] [next button]
    const monthHeading = page.locator("h2", { hasText: currentMonthName });
    const navContainer = monthHeading.locator("..");
    const prevButton = navContainer.locator("button").first();
    await prevButton.click();

    // Wait for navigation, then check the month changed
    const prevMonthIndex = (currentMonth - 1 + 12) % 12;
    const prevMonthName = MONTH_NAMES[prevMonthIndex];
    await expect(page.locator(`text=${prevMonthName}`).first()).toBeVisible({ timeout: 5000 });
  });

  test("Month navigation: click next month returns to current", async ({ page }) => {
    await login(page);
    await page.goto("/calendar");
    await expect(page.getByRole("heading", { name: "Calendar" })).toBeVisible({ timeout: 5000 });

    // Go back
    const currentMonthName = MONTH_NAMES[new Date().getMonth()];
    const monthHeading = page.locator("h2").first();
    const navContainer = monthHeading.locator("..");
    const navButtons = navContainer.locator("button");
    const prevButton = navButtons.first();
    await prevButton.click();

    // Wait for month to change
    await page.waitForTimeout(500);

    // Then go forward — the "next" button is the last nav button
    const nextButton = navContainer.locator("button").last();
    await nextButton.click();

    // Should be back to current month
    await expect(page.locator(`text=${currentMonthName}`).first()).toBeVisible({ timeout: 5000 });
  });

  test("Yearly heatmap tab loads", async ({ page }) => {
    await login(page);
    await page.goto("/calendar");
    await expect(page.getByRole("heading", { name: "Calendar" })).toBeVisible({ timeout: 5000 });

    // Switch to Yearly tab
    await page.getByRole("tab", { name: "Yearly" }).click();

    // The current year should be displayed
    const currentYear = new Date().getFullYear().toString();
    await expect(page.locator(`text=${currentYear}`).first()).toBeVisible({ timeout: 5000 });
  });

  test("Calendar page heading shows current month and year", async ({ page }) => {
    await login(page);
    await page.goto("/calendar");

    const currentMonth = MONTH_NAMES[new Date().getMonth()];
    const currentYear = new Date().getFullYear().toString();

    // Both month and year should be visible on the calendar
    await expect(page.locator(`text=${currentMonth}`).first()).toBeVisible({ timeout: 5000 });
    await expect(page.locator(`text=${currentYear}`).first()).toBeVisible({ timeout: 5000 });
  });
});
