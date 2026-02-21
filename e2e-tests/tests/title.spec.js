import { expect, test } from "@playwright/test";

test('Page at / has heading "Work-time tracking".', async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Work-time tracking" })).toBeVisible();
});
