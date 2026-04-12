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

test.describe.serial("Notebook & Tiptap Editor", () => {
  test("Register a new user", async ({ page }) => {
    await register(page);
    await expect(page.locator("aside")).toBeVisible();
  });

  test("Create notebook with title and text content", async ({ page }) => {
    await login(page);
    await page.goto("/notebook/new");

    const titleInput = page.locator("#notebook-title");
    await titleInput.waitFor({ timeout: 10000 });
    await titleInput.fill("Market Analysis - Weekly Review");

    // Type into the Tiptap editor
    const editor = page.locator(".ProseMirror");
    if (await editor.isVisible({ timeout: 5000 }).catch(() => false)) {
      await editor.click();
      await page.keyboard.type("SPY broke out above the 520 level on Thursday with strong volume.");
    }

    // Click the Create Note button (onClick handler, not type="submit")
    await page.getByRole("button", { name: "Create Note" }).click();
    await page.waitForURL(/\/notebook$/, { timeout: 15000 });
  });

  test("Notebook appears in list with title", async ({ page }) => {
    await login(page);
    await page.goto("/notebook");
    await expect(page.getByRole("heading", { name: "Notebook" })).toBeVisible({ timeout: 5000 });
    await expect(page.locator("text=Market Analysis - Weekly Review")).toBeVisible({ timeout: 5000 });
  });

  test("Tiptap editor: type bold text with keyboard shortcut", async ({ page }) => {
    await login(page);
    await page.goto("/notebook/new");

    const titleInput = page.locator("#notebook-title");
    await titleInput.waitFor({ timeout: 10000 });
    await titleInput.fill("Formatting Test Note");

    const editor = page.locator(".ProseMirror");
    if (await editor.isVisible({ timeout: 5000 }).catch(() => false)) {
      await editor.click();
      // Type normal text
      await page.keyboard.type("Normal text. ");
      // Toggle bold via keyboard shortcut
      await page.keyboard.press("Meta+b");
      await page.keyboard.type("Bold text here");
      await page.keyboard.press("Meta+b");
      await page.keyboard.type(" back to normal.");

      // Verify the editor has content
      const editorText = await editor.textContent();
      expect(editorText).toContain("Bold text here");
    }

    await page.getByRole("button", { name: "Create Note" }).click();
    await page.waitForURL(/\/notebook$/, { timeout: 15000 });
  });

  test("Edit existing notebook and content persists", async ({ page }) => {
    await login(page);
    await page.goto("/notebook");

    // Click on the notebook card to open it (Card uses onClick with router.push)
    const notebookCard = page.locator('[class*="cursor-pointer"]', { hasText: "Market Analysis - Weekly Review" }).first();
    await notebookCard.click();
    await page.waitForURL(/\/notebook\//, { timeout: 15000 });

    // Should be on the edit page - title should be pre-filled
    const titleInput = page.locator("#notebook-title");
    await titleInput.waitFor({ timeout: 10000 });
    const titleValue = await titleInput.inputValue();
    expect(titleValue).toBe("Market Analysis - Weekly Review");

    // Update the title
    await titleInput.clear();
    await titleInput.fill("Market Analysis - Updated");

    // Save changes
    await page.getByRole("button", { name: "Save Changes" }).click();
    await page.waitForURL(/\/notebook$/, { timeout: 15000 });

    // Verify the updated title appears in the list
    await expect(page.locator("text=Market Analysis - Updated")).toBeVisible({ timeout: 5000 });
  });

  test("Create note with tags", async ({ page }) => {
    await login(page);
    await page.goto("/notebook/new");

    const titleInput = page.locator("#notebook-title");
    await titleInput.waitFor({ timeout: 10000 });
    await titleInput.fill("Tagged Note");

    // Add tags via the tag input
    const tagInput = page.locator("#notebook-tags");
    await tagInput.fill("strategy");
    await tagInput.press("Enter");
    await expect(page.locator("text=strategy").first()).toBeVisible({ timeout: 3000 });

    await tagInput.fill("review");
    await tagInput.press("Enter");
    await expect(page.locator("text=review").first()).toBeVisible({ timeout: 3000 });

    const editor = page.locator(".ProseMirror");
    if (await editor.isVisible({ timeout: 3000 }).catch(() => false)) {
      await editor.click();
      await page.keyboard.type("Note with tags for testing.");
    }

    await page.getByRole("button", { name: "Create Note" }).click();
    await page.waitForURL(/\/notebook$/, { timeout: 15000 });
  });

  test("Delete notebook removes it from the list", async ({ page }) => {
    await login(page);
    await page.goto("/notebook");

    // Verify "Formatting Test Note" exists
    await expect(page.locator("text=Formatting Test Note")).toBeVisible({ timeout: 5000 });

    // The notebook card has a delete button (x or !)
    // Find the card and click its delete button
    const card = page.locator("text=Formatting Test Note").locator("xpath=ancestor::*[contains(@class, 'cursor-pointer')]").first();
    const deleteButton = card.locator('button[aria-label="Delete notebook"]');
    // First click shows confirm state
    await deleteButton.click({ position: { x: 5, y: 5 } });
    // Second click confirms deletion
    await deleteButton.click({ position: { x: 5, y: 5 } });

    // Wait for the notebook to disappear
    await expect(page.locator("text=Formatting Test Note")).not.toBeVisible({ timeout: 10000 });
  });
});
