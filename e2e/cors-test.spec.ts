import { test } from "@playwright/test";

test("check CORS on production register", async ({ page }) => {
  page.on("console", msg => { if (msg.type() === "error") console.log("CONSOLE ERROR:", msg.text()); });
  page.on("pageerror", err => console.log("PAGE ERROR:", err.message));
  page.on("requestfailed", req => console.log("REQUEST FAILED:", req.url(), req.failure()?.errorText));
  page.on("response", res => { if (res.status() >= 400) console.log("HTTP ERROR:", res.status(), res.url()); });

  await page.goto("https://robinhood-r1qvsfil9-people-wise.vercel.app/register");
  await page.waitForTimeout(2000);

  await page.fill("#name", "CORSTest");
  await page.fill("#email", `cors-${Date.now()}@test.com`);
  await page.fill("#password", "TestPass123!");
  await page.click('button[type="submit"]');
  await page.waitForTimeout(5000);

  console.log("FINAL URL:", page.url());
  const errorText = await page.locator(".text-red-500").textContent().catch(() => "no error element");
  console.log("ERROR TEXT:", errorText);
});
