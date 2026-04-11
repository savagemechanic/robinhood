import { test } from "@playwright/test";

test("debug production errors", async ({ page }) => {
  const errors: string[] = [];

  page.on("console", msg => {
    const text = msg.text();
    if (msg.type() === "error" || text.toLowerCase().includes("cors") || text.toLowerCase().includes("error")) {
      errors.push(`[CONSOLE ${msg.type()}] ${text}`);
    }
  });
  page.on("pageerror", err => errors.push(`[PAGE ERROR] ${err.message}`));
  page.on("requestfailed", req => errors.push(`[REQ FAILED] ${req.method()} ${req.url()} - ${req.failure()?.errorText}`));
  page.on("response", res => {
    if (res.status() >= 400) errors.push(`[HTTP ${res.status()}] ${res.url()}`);
  });

  // 1. Go to register
  console.log("--- NAVIGATING TO REGISTER ---");
  await page.goto("https://robinhood-im2c62mad-people-wise.vercel.app/register");
  await page.waitForTimeout(3000);
  errors.forEach(e => console.log(e));
  errors.length = 0;

  // 2. Fill and submit
  console.log("--- FILLING FORM ---");
  const email = `debug-${Date.now()}@test.com`;
  await page.fill("#name", "DebugUser");
  await page.fill("#email", email);
  await page.fill("#password", "TestPass123!");

  console.log("--- SUBMITTING ---");
  await page.click('button[type="submit"]');
  await page.waitForTimeout(8000);

  // Collect all errors
  errors.forEach(e => console.log(e));

  console.log("--- FINAL URL:", page.url());

  // Check for visible error messages
  const errorEl = await page.locator(".text-red-500").allTextContents();
  if (errorEl.length > 0) console.log("--- VISIBLE ERRORS:", errorEl.join(", "));

  // Check page content for error keywords
  const body = await page.textContent("body") ?? "";
  if (body.includes("CORS") || body.includes("cors")) console.log("--- BODY CONTAINS CORS ERROR");
  if (body.includes("Registration failed")) console.log("--- REGISTRATION FAILED TEXT FOUND");
  if (body.includes("error") || body.includes("Error")) {
    const snippets = body.match(/.{0,50}[Ee]rror.{0,50}/g) ?? [];
    snippets.forEach(s => console.log("--- ERROR SNIPPET:", s.trim()));
  }
});
