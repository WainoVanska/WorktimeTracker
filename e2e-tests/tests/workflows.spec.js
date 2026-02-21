import { expect, test } from "@playwright/test";

const uniqueEmail = () => `user_${Date.now()}_${Math.random().toString(16).slice(2)}@example.com`;

const statValue = (page, labelText) => {
  const label = page.locator(".stats .label", { hasText: labelText }).first();
  return label.locator("xpath=following-sibling::*[1]");
};

const register = async (page, { email, password }) => {
  await page.goto("/register");
  await page.waitForLoadState("networkidle");

  await page.getByPlaceholder("Email").fill(email);
  await page.getByPlaceholder("Password").fill(password);

  await page.waitForTimeout(500);

  const navPromise = page.waitForURL("**/", { timeout: 20_000 }).catch(() => null);
  const successMessage = page
    .getByText("Registered! Redirecting to login...", { exact: false })
    .waitFor({ timeout: 20_000 })
    .catch(() => null);

  await page.getByRole("button", { name: "Register" }).click();

  await Promise.race([navPromise, successMessage]);
};

const login = async (page, { email, password }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByPlaceholder("Email").fill(email);
  await page.getByPlaceholder("Password").fill(password);

  await page.waitForTimeout(500);
  await page.getByRole("button", { name: "Login" }).click();

  await expect(page.getByRole("button", { name: "Start working" })).toBeVisible({ timeout: 20_000 });
};

test("Register -> Login flow", async ({ page }) => {
  const email = uniqueEmail();
  const password = "password123";

  await register(page, { email, password });
  await login(page, { email, password });
});

test("Start session -> Finish session -> Rate concentration flow", async ({ page }) => {
  const email = uniqueEmail();
  const password = "password123";

  await register(page, { email, password });
  await login(page, { email, password });

  await page.getByRole("button", { name: "Start working" }).click();
  await page.waitForTimeout(1500);

  const dialogPromise = page.waitForEvent("dialog").then(async (dialog) => {
    expect(dialog.type()).toBe("prompt");
    await dialog.accept("5");
  });
  await page.getByRole("button", { name: "Finish working" }).click();
  await dialogPromise;

  await expect(statValue(page, "Total sessions")).toHaveText("1");
  await expect(statValue(page, "Average concentration score")).toHaveText("5");
});

test("View statistics flow", async ({ page }) => {
  const email = uniqueEmail();
  const password = "password123";

  await register(page, { email, password });
  await login(page, { email, password });

  await page.getByRole("button", { name: "Start working" }).click();
  await page.waitForTimeout(1500);

  const dialogPromise = page.waitForEvent("dialog").then(async (dialog) => {
    expect(dialog.type()).toBe("prompt");
    await dialog.accept("6");
  });
  await page.getByRole("button", { name: "Finish working" }).click();
  await dialogPromise;

  await expect(statValue(page, "Total time worked")).toHaveText(/0:0[1-9]/);
  await expect(statValue(page, "Total sessions")).toHaveText("1");
  await expect(statValue(page, "Average concentration score")).toHaveText("6");
});
