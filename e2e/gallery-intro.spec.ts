import { expect, test } from "@playwright/test";

test.describe("Gallery Intro Animation", () => {
  test("アニメーション中は操作できず、終了後に操作可能になる", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const list = page.locator("main ul");
    const firstButton = page.locator("main ul > li > button").first();
    const dialog = page.getByRole("dialog");

    await expect(list).toHaveAttribute("inert", "");

    await page.mouse.click(150, 450);
    await expect(dialog).toHaveCount(0);

    await firstButton.evaluate((button) => button.focus());
    await expect(firstButton).not.toBeFocused();

    await page.keyboard.press("Tab");
    await expect(firstButton).not.toBeFocused();

    await page.keyboard.press("Enter");
    await expect(dialog).toHaveCount(0);

    await expect(list).not.toHaveAttribute("inert", {
      timeout: 10000,
    });

    await firstButton.focus();
    await expect(firstButton).toBeFocused();

    await firstButton.click();
    await expect(dialog).toBeVisible();
  });
});
