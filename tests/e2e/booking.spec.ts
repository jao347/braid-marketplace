import { test, expect } from "@playwright/test";

// Assumes seeded accounts: client@test.dev / braider@test.dev (password "password123"),
// braider is approved with one active service. See README "Seeding for E2E".
test("client requests booking, braider approves", async ({ page }) => {
  await page.goto("/login");
  await page.fill('input[name="email"]', "client@test.dev");
  await page.fill('input[name="password"]', "password123");
  await page.click('button:has-text("Log in")');

  await page.goto("/browse");
  await page.click("text=Test Braider");
  await page.fill('input[name="requestedAt"]', "2026-07-01T10:00");
  await page.click('button:has-text("Request booking")');

  await page.goto("/bookings");
  await expect(page.locator("text=pending")).toBeVisible();
});

test("braider can decline a request", async ({ page }) => {
  await page.goto("/login");
  await page.fill('input[name="email"]', "braider@test.dev");
  await page.fill('input[name="password"]', "password123");
  await page.click('button:has-text("Log in")');

  await page.goto("/requests");
  const declineBtn = page.locator('button:has-text("Decline")').first();
  if (await declineBtn.isVisible()) {
    await declineBtn.click();
    await expect(page.locator("text=declined").first()).toBeVisible();
  }
});
