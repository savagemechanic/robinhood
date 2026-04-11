import { test } from "@playwright/test";

test("check CORS on production login", async ({ page }) => {
  page.on("console", msg => { if (msg.type() === "error") console.log("CONSOLE ERROR:", msg.text()); });
  page.on("pageerror", err => console.log("PAGE ERROR:", err.message));
  page.on("requestfailed", req => console.log("REQUEST FAILED:", req.url(), req.failure()?.errorText));

  await page.goto("https://robinhood-r1qvsfil9-people-wise.vercel.app/login");
  await page.waitForTimeout(2000);

  await page.fill("#email", "test@test.com");
  await page.fill("#password", "Test1234!");
  await page.click('button[type="submit"]');
  await page.waitForTimeout(5000);

  console.log("FINAL URL:", page.url());
  const errorText = await page.locator(".text-red-500").textContent().catch(() => "no error element");
  console.log("ERROR TEXT:", errorText);

  // Now try navigating to trades page
  await page.goto("https://robinhood-r1qvsfil9-people-wise.vercel.app/trades");
  await page.waitForTimeout(3000);
  console.log("TRADES URL:", page.url());

  // Check console for CORS errors
  const logs: string[] = [];
  page.on("console", msg => logs.push(msg.text()));
  await page.waitForTimeout(2000);
  console.log("CONSOLE LOGS:", logs.join("\n"));
});
