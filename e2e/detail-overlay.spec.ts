import { expect, test, type Page } from "@playwright/test";

const cardButtons = (page: Page) => page.locator("main ul > li > button");
const dialog = (page: Page) => page.getByRole("dialog");

async function openFirstCard(page: Page): Promise<void> {
  await cardButtons(page).first().click();
  await expect(dialog(page)).toBeVisible();
}

async function getFirstCardX(page: Page): Promise<number> {
  const box = await page.locator("main ul > li").first().boundingBox();
  if (!box) throw new Error("ギャラリーの位置を取得できません");
  return box.x;
}

async function waitForMotionToStop(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const card = document.querySelector("main ul > li");
    if (!card) throw new Error("カードが存在しません");

    let previousX = card.getBoundingClientRect().left;
    let stableFrames = 0;

    for (let i = 0; i < 300; i++) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      const currentX = card.getBoundingClientRect().left;

      stableFrames = Math.abs(currentX - previousX) < 0.05 ? stableFrames + 1 : 0;
      if (stableFrames >= 12) return;
      previousX = currentX;
    }

    throw new Error("カードの移動が停止しませんでした");
  });
}

test.describe("DetailOverlay", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(cardButtons(page)).toHaveCount(8);

    await expect(page.locator("main ul")).not.toHaveAttribute("inert");
  });

  test("クリックした作品の情報を表示する", async ({ page }) => {
    await cardButtons(page).nth(1).click();

    const overlay = dialog(page);
    await expect(overlay).toBeVisible();
    await expect(overlay).toHaveAccessibleName("Project 2");

    const link = overlay.getByRole("link", { name: "Project 2" });
    await expect(link).toHaveAttribute("href", "https://example.com/2");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noreferrer");
    await expect(overlay.getByRole("button", { name: "[back]" })).toBeVisible();
  });

  test("Tabで選択したカードをEnterで開ける", async ({ page }) => {
    const firstButton = cardButtons(page).first();

    await page.keyboard.press("Tab");
    await expect(firstButton).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(dialog(page)).toBeVisible();
    await expect(dialog(page).getByRole("link", { name: "Project 1" })).toBeVisible();
  });

  test("Tab・Shift+Tabでリンクとボタンに移動でき、背景のカードにはフォーカスしない", async ({
    page,
  }) => {
    await openFirstCard(page);

    const link = dialog(page).getByRole("link", { name: "Project 1" });
    const back = dialog(page).getByRole("button", { name: "[back]" });

    await expect(link).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(back).toBeFocused();

    await page.keyboard.press("Shift+Tab");
    await expect(link).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(back).toBeFocused();

    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Tab");

      const backgroundFocused = await cardButtons(page).evaluateAll((elements) =>
        elements.some((element) => element === document.activeElement),
      );
      expect(backgroundFocused).toBe(false);
      await expect(dialog(page)).toBeVisible();
    }

    await back.focus();
    await expect(back).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(link).toBeFocused();
  });

  test("戻るボタンをクリックすると閉じる", async ({ page }) => {
    await openFirstCard(page);

    await dialog(page).getByRole("button", { name: "[back]" }).click();
    await expect(dialog(page)).toHaveCount(0);
  });

  test("戻るボタンをEnterで操作して閉じられる", async ({ page }) => {
    await openFirstCard(page);

    const back = dialog(page).getByRole("button", { name: "[back]" });
    await back.focus();
    await page.keyboard.press("Enter");

    await expect(dialog(page)).toHaveCount(0);
  });

  test("Escapeで閉じられる", async ({ page }) => {
    await openFirstCard(page);

    await page.keyboard.press("Escape");
    await expect(dialog(page)).toHaveCount(0);
  });

  test("キーボードで開いたダイアログを閉じると元のカードへフォーカスが戻る", async ({ page }) => {
    const firstButton = cardButtons(page).first();

    await page.keyboard.press("Tab");
    await expect(firstButton).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(dialog(page)).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog(page)).toHaveCount(0);
    await expect(firstButton).toBeFocused();
  });

  test("背景クリックでは閉じず、背景のカードを操作できない", async ({ page }) => {
    await openFirstCard(page);

    await page.mouse.click(30, 30);
    await expect(dialog(page)).toBeVisible();

    await page.mouse.click(550, 450);
    await expect(dialog(page)).toHaveAccessibleName("Project 1");

    expect(await dialog(page).evaluate((element) => element.matches(":modal"))).toBe(true);
  });

  test("表示中のホイール・ドラッグは背後のギャラリーを動かさない", async ({ page }) => {
    await openFirstCard(page);

    const before = await getFirstCardX(page);

    await page.mouse.move(150, 450);
    await page.mouse.wheel(0, 900);
    await page.mouse.down();
    await page.mouse.move(50, 450, { steps: 10 });
    await page.mouse.up();

    await page.waitForTimeout(550);
    expect(Math.abs((await getFirstCardX(page)) - before)).toBeLessThan(2);
    await expect(dialog(page)).toBeVisible();
  });

  test("閉じてもギャラリーのスクロール位置が維持される", async ({ page }) => {
    await page.mouse.move(180, 450);
    await page.mouse.wheel(0, 700);
    await waitForMotionToStop(page);

    const before = await getFirstCardX(page);

    await cardButtons(page).nth(1).click();
    await expect(dialog(page)).toBeVisible();

    await dialog(page).getByRole("button", { name: "[back]" }).click();
    await expect(dialog(page)).toHaveCount(0);

    expect(Math.abs((await getFirstCardX(page)) - before)).toBeLessThan(3);
  });
});
