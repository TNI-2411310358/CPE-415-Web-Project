import { chromium } from "playwright";
import chrome from "@sparticuz/chromium";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";

export async function smoke(origin) {
  const browser = await chromium.launch({ executablePath: await chrome.executablePath() });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.name));
    await page.route("**/*", route => new URL(route.request().url()).origin === origin
      ? route.continue() : route.abort());
    for (const width of [1280, 375]) {
      const username = "browser" + width;
      const password = randomUUID();
      await page.setViewportSize({ width, height: 800 });
      async function check(selector) {
        await page.waitForSelector(selector);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
          [...document.images].every(image => image.complete && image.naturalWidth)));
      }
      await page.goto(origin + "/register");
      await check("#fullName");
      await page.fill("#username", username);
      await page.fill("#fullName", "Browser Test");
      await page.fill("#email", username + "@example.invalid");
      await page.fill("#password", password);
      await page.fill("#confirmPassword", password);
      await page.click("form button");
      await check(".confirmation");
      await page.click(".confirmation a");
      await check("#username");
      await page.fill("#username", username);
      await page.fill("#password", password);
      await page.click("form button");
      await check(".inventory table");
      await page.click(".toolbar .secondary");
      await check(".scan [role=alert]");
      await page.keyboard.press("Escape");
      await page.click(".toolbar .actions > button:last-child");
      await page.fill("[name=name]", "Review");
      await page.selectOption("[name=type]", "Switch");
      await page.fill("[name=ipAddress]", "192.0.2.4");
      await page.click(".device-editor button[type=submit]");
      await check(".inventory .link");
      await page.click(".inventory .link");
      await check("#detail-title");
      await page.click("dialog[open] .primary");
      await page.fill("[name=name]", "Edited");
      await page.click(".device-editor button[type=submit]");
      await check('.link:has-text("Edited")');
      await page.goto(origin + "/dashboard");
      await check('.metrics[aria-busy=false]');
      await page.goto(origin + "/topology");
      await check(".map-node");
      await page.click(".map-node");
      await check("#device-history-title");
      await page.keyboard.press("Escape");
      await page.goto(origin + "/settings");
      await check("#settings-time-format");
      await page.selectOption("#settings-time-format", "12");
      await page.goto(origin + "/devices");
      await page.click("summary");
      await page.click(".menu button:last-child");
      await page.click("dialog[open] .danger");
      await check("td[colspan]");
      await page.goto(origin + "/account");
      await check(".profile-data");
      await page.click(".account-page button");
      await check("#username");
      assert(await page.evaluate(() => !sessionStorage.getItem("nimsSessionToken")));
      console.log("PASS browser", width);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
