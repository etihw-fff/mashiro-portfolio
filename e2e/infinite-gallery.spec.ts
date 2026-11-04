import { expect, test, type Page } from "@playwright/test";

const GAP = 20;
const ORIGINAL_COUNT = 4;

const cards = (page: Page) => page.locator("main ul > li");
const cardButtons = (page: Page) => page.locator("main ul > li > button");

async function getCardX(page: Page): Promise<number> {
  const box = await cards(page).first().boundingBox();

  if (!box) {
    throw new Error("カードの位置を取得できません");
  }

  return box.x;
}

async function getCardStep(page: Page): Promise<number> {
  const cardWidth = await cards(page)
    .first()
    .evaluate((card) => card.getBoundingClientRect().width);

  return cardWidth + GAP;
}

async function getOriginalWidth(page: Page): Promise<number> {
  return ORIGINAL_COUNT * (await getCardStep(page));
}

async function getPhase(page: Page): Promise<number> {
  const x = await getCardX(page);
  const originalWidth = await getOriginalWidth(page);

  return ((-x % originalWidth) + originalWidth) % originalWidth;
}

async function waitForMotionToStop(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const card = document.querySelector("main ul > li");

    if (!card) {
      throw new Error("カードが存在しません");
    }

    let previousX = card.getBoundingClientRect().left;
    let stableFrames = 0;

    for (let i = 0; i < 300; i++) {
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      });

      const currentX = card.getBoundingClientRect().left;

      if (Math.abs(currentX - previousX) < 0.05) {
        stableFrames++;
      } else {
        stableFrames = 0;
      }

      if (stableFrames >= 12) return;

      previousX = currentX;
    }

    throw new Error("カードの移動が停止しませんでした");
  });
}

async function expectContinuousGallery(page: Page): Promise<void> {
  const viewportWidth = page.viewportSize()?.width;

  if (!viewportWidth) {
    throw new Error("画面幅を取得できません");
  }

  const positions = await cards(page).evaluateAll((elements) =>
    elements.map((element) => {
      const rect = element.getBoundingClientRect();

      return {
        left: rect.left,
        right: rect.right,
        width: rect.width,
        label: element.querySelector("button")?.getAttribute("aria-label") ?? "",
      };
    }),
  );

  const visible = positions
    .filter((card) => card.right > 0 && card.left < viewportWidth)
    .sort((a, b) => a.left - b.left);

  expect(visible.length).toBeGreaterThan(1);

  const first = visible[0];
  const last = visible[visible.length - 1];

  if (!first || !last) {
    throw new Error("表示中のカードを取得できません");
  }

  expect(first.left).toBeLessThanOrEqual(GAP + 2);
  expect(last.right).toBeGreaterThanOrEqual(viewportWidth - GAP - 2);

  for (let i = 0; i < visible.length - 1; i++) {
    const current = visible[i];
    const next = visible[i + 1];

    if (!current || !next) {
      throw new Error("比較対象のカードを取得できません");
    }

    const actualGap = next.left - current.right;

    expect(Math.abs(actualGap - GAP)).toBeLessThan(2);

    const currentId = Number(current.label.match(/Project (\d+)/)?.[1]);
    const nextId = Number(next.label.match(/Project (\d+)/)?.[1]);

    expect(currentId).toBeGreaterThanOrEqual(1);
    expect(currentId).toBeLessThanOrEqual(ORIGINAL_COUNT);
    expect(nextId).toBe((currentId % ORIGINAL_COUNT) + 1);
  }
}

async function getFocusedCard(page: Page): Promise<{
  label: string;
  left: number;
  right: number;
  viewportWidth: number;
} | null> {
  return page.evaluate(() => {
    const button = document.activeElement;

    if (!(button instanceof HTMLButtonElement)) return null;
    if (!button.matches("main ul > li > button")) return null;

    const rect = button.getBoundingClientRect();

    return {
      label: button.getAttribute("aria-label") ?? "",
      left: rect.left,
      right: rect.right,
      viewportWidth: window.innerWidth,
    };
  });
}

async function expectFocusedCardVisible(page: Page): Promise<void> {
  await expect
    .poll(async () => {
      const focused = await getFocusedCard(page);

      if (!focused) return false;

      return focused.left >= -2 && focused.right <= focused.viewportWidth + 2;
    })
    .toBe(true);
}

test.describe("InfiniteGallery", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(cards(page)).toHaveCount(8);

    await expect(page.locator("main ul")).not.toHaveAttribute("inert");
  });
  test("初期位置・縦中央・画面幅に応じたカードサイズと枚数", async ({ page }) => {
    const cases = [
      { width: 390, cardWidth: 260, count: 4 },
      { width: 768, cardWidth: 282, count: 4 },
      { width: 960, cardWidth: 294, count: 8 },
      { width: 1440, cardWidth: 322, count: 8 },
      { width: 1920, cardWidth: 350, count: 8 },
      { width: 3840, cardWidth: 350, count: 12 },
    ];

    for (const item of cases) {
      await page.setViewportSize({ width: item.width, height: 900 });

      await page.reload();
      await expect(cards(page)).toHaveCount(item.count);

      const box = await cards(page).first().boundingBox();
      const imageBox = await cards(page).first().locator("button > span").first().boundingBox();

      if (!box || !imageBox) {
        throw new Error("カードのサイズを取得できません");
      }

      expect(Math.abs(box.x)).toBeLessThan(3);
      expect(Math.abs(box.width - item.cardWidth)).toBeLessThan(2);

      const cardCenterY = box.y + box.height / 2;

      expect(Math.abs(cardCenterY - 450)).toBeLessThan(3);
      expect(Math.abs(imageBox.height - (imageBox.width * 10) / 7)).toBeLessThan(2);

      await expect(page.locator("main ul")).toHaveCSS("column-gap", "20px");
    }
  });

  test("ホイールで左右に移動する", async ({ page }) => {
    const initialX = await getCardX(page);

    await page.mouse.move(180, 450);
    await page.mouse.wheel(0, 1000);

    await expect.poll(() => getCardX(page)).toBeLessThan(initialX - 80);

    await waitForMotionToStop(page);
    const movedX = await getCardX(page);

    await page.mouse.wheel(0, -1000);

    await expect.poll(() => getCardX(page)).toBeGreaterThan(movedX + 80);
  });

  test("ドラッグ・慣性移動・スナップなし", async ({ page }) => {
    const originalWidth = await getOriginalWidth(page);
    const cardStep = await getCardStep(page);
    const initialX = await getCardX(page);

    await page.evaluate(() => {
      document.addEventListener(
        "pointerup",
        () => {
          const card = document.querySelector("main ul > li");
          if (!card) return;

          document.documentElement.dataset.releaseX = String(card.getBoundingClientRect().left);
        },
        { capture: true, once: true },
      );
    });

    await page.mouse.move(260, 450);
    await page.mouse.down();
    await page.mouse.move(200, 450, { steps: 6 });

    await page.waitForTimeout(120);

    await page.mouse.move(100, 450, { steps: 12 });
    await page.mouse.up();

    const releaseXText = await page.locator("html").getAttribute("data-release-x");
    expect(releaseXText).not.toBeNull();

    const releaseX = Number(releaseXText);

    expect(releaseX).toBeLessThan(initialX - 50);

    const releasePhase = ((-releaseX % originalWidth) + originalWidth) % originalWidth;

    await expect
      .poll(async () => {
        const phase = await getPhase(page);
        const difference = Math.abs(phase - releasePhase);

        return Math.min(difference, originalWidth - difference);
      })
      .toBeGreaterThan(1);

    await waitForMotionToStop(page);

    const phase = await getPhase(page);
    const remainder = phase % cardStep;
    const distanceToSnap = Math.min(remainder, cardStep - remainder);

    expect(distanceToSnap).toBeGreaterThan(1);

    const beforeRight = await getPhase(page);

    await page.mouse.move(150, 450);
    await page.mouse.down();
    await page.mouse.move(260, 450, { steps: 10 });

    const afterRight = await getPhase(page);

    const rightMovement =
      (((beforeRight - afterRight) % originalWidth) + originalWidth) % originalWidth;

    expect(rightMovement).toBeGreaterThan(40);

    await page.mouse.up();
  });

  test("左右に何周しても順番とGapが崩れない", async ({ page }) => {
    await expectContinuousGallery(page);

    await page.mouse.move(180, 450);

    for (let i = 0; i < 18; i++) {
      await page.mouse.wheel(0, 1000);
    }

    await waitForMotionToStop(page);
    await expectContinuousGallery(page);

    for (let i = 0; i < 36; i++) {
      await page.mouse.wheel(0, -1000);
    }

    await waitForMotionToStop(page);
    await expectContinuousGallery(page);
  });

  test("カードの移動に合わせてパララックスが変化する", async ({ page }) => {
    const image = cards(page).first().locator("[data-parallax-image]");

    await expect(image).toHaveCount(1);

    const getObjectPosition = async () =>
      image.evaluate((element) => parseFloat(getComputedStyle(element).objectPosition));

    const before = await getObjectPosition();

    await page.mouse.move(180, 450);
    await page.mouse.wheel(0, 700);

    await expect.poll(getObjectPosition).toBeGreaterThan(before + 2);

    const after = await getObjectPosition();

    expect(after).toBeGreaterThanOrEqual(0);
    expect(after).toBeLessThanOrEqual(100);
  });

  test("画面幅を変更してもスクロール位置を維持する", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 900 });
    await expect(cards(page)).toHaveCount(8);

    await page.mouse.move(180, 450);
    await page.mouse.wheel(0, 900);
    await waitForMotionToStop(page);

    const before = await getCardX(page);

    await page.setViewportSize({ width: 3840, height: 900 });
    await expect(cards(page)).toHaveCount(12);

    await expect.poll(async () => Math.abs((await getCardX(page)) - before)).toBeLessThan(3);

    await expectContinuousGallery(page);
  });

  test("ホイールとドラッグを切り替えても位置が飛ばない", async ({ page }) => {
    const originalWidth = await getOriginalWidth(page);

    await page.mouse.move(200, 450);

    await page.mouse.wheel(0, 400);
    await waitForMotionToStop(page);

    await page.mouse.move(200, 450);
    await page.mouse.down();
    await page.mouse.move(90, 450, { steps: 12 });
    await page.mouse.up();

    await waitForMotionToStop(page);

    const before = await getPhase(page);

    await page.mouse.wheel(0, 200);
    await waitForMotionToStop(page);

    const after = await getPhase(page);
    const movement = (((after - before) % originalWidth) + originalWidth) % originalWidth;

    expect(movement).toBeGreaterThan(5);
    expect(movement).toBeLessThan(100);

    await expectContinuousGallery(page);

    await page.mouse.move(260, 450);
    await page.mouse.down();
    await page.mouse.move(60, 450, { steps: 8 });
    await page.mouse.up();

    await page.mouse.wheel(0, 300);
    await waitForMotionToStop(page);

    await expectContinuousGallery(page);
  });

  test("Tab移動の対象は、複製されたカードのうち1枚だけ", async ({ page }) => {
    await expect(cardButtons(page)).toHaveCount(8);
    await expect(page.locator('main ul > li > button[tabindex="0"]')).toHaveCount(1);
    await expect(page.locator('main ul > li > button[tabindex="-1"]')).toHaveCount(7);

    await page.keyboard.press("Tab");
    await expect(cardButtons(page).first()).toBeFocused();
  });

  test("右矢印キーで作品の順番どおり無限に移動し、選択カードが画面内に表示される", async ({
    page,
  }) => {
    await page.keyboard.press("Tab");

    for (let i = 1; i <= 12; i++) {
      await page.keyboard.press("ArrowRight");

      const expectedTitle = `Project ${(i % ORIGINAL_COUNT) + 1}の詳細を表示`;

      await expect.poll(async () => (await getFocusedCard(page))?.label ?? "").toBe(expectedTitle);

      await waitForMotionToStop(page);
      await expectFocusedCardVisible(page);
    }

    await expectContinuousGallery(page);
  });

  test("左矢印キーでも逆順に循環し、選択カードが画面内に表示される", async ({ page }) => {
    await page.keyboard.press("Tab");

    for (let i = 1; i <= 8; i++) {
      await page.keyboard.press("ArrowLeft");

      const expectedNumber = ((ORIGINAL_COUNT - (i % ORIGINAL_COUNT)) % ORIGINAL_COUNT) + 1;

      await expect
        .poll(async () => (await getFocusedCard(page))?.label ?? "")
        .toBe(`Project ${expectedNumber}の詳細を表示`);

      await waitForMotionToStop(page);
      await expectFocusedCardVisible(page);
    }

    await expectContinuousGallery(page);
  });

  test("ホイール後にTabを押しても、表示中のカードへフォーカスする", async ({ page }) => {
    await page.mouse.move(180, 450);
    await page.mouse.wheel(0, 1100);
    await waitForMotionToStop(page);

    await expect(page.locator('main ul > li > button[tabindex="0"]')).toHaveCount(1);
    await page.keyboard.press("Tab");

    const focused = await getFocusedCard(page);

    expect(focused).not.toBeNull();
    expect((focused?.right ?? 0) > 0 && (focused?.left ?? Infinity) < 1440).toBe(true);
  });

  test("矢印キーからホイールに切り替えても位置が飛ばない", async ({ page }) => {
    const originalWidth = await getOriginalWidth(page);

    await page.keyboard.press("Tab");

    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("ArrowRight");
    }

    await waitForMotionToStop(page);

    const before = await getPhase(page);

    await page.mouse.move(180, 450);
    await page.mouse.wheel(0, 500);
    await waitForMotionToStop(page);

    const after = await getPhase(page);
    const movement = (((after - before) % originalWidth) + originalWidth) % originalWidth;

    expect(movement).toBeGreaterThan(5);
    expect(movement).toBeLessThan(200);

    await expectContinuousGallery(page);
  });

  test("Enterキーで選択中のカードの詳細を開ける", async ({ page }) => {
    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowRight");
    await waitForMotionToStop(page);
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog");

    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName("Project 2");
  });

  test("Spaceキーでも選択中のカードの詳細を開ける", async ({ page }) => {
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");

    const dialog = page.getByRole("dialog");

    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName("Project 1");
  });

  test("画面幅変更後もキーボード操作を継続できる", async ({ page }) => {
    await page.setViewportSize({ width: 3840, height: 900 });
    await expect(cardButtons(page)).toHaveCount(12);
    await expect(page.locator('main ul > li > button[tabindex="0"]')).toHaveCount(1);

    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowRight");

    await expect
      .poll(async () => (await getFocusedCard(page))?.label ?? "")
      .toBe("Project 2の詳細を表示");

    await expectFocusedCardVisible(page);
  });

  test("リサイズ時にカード幅と複製枚数が更新される", async ({ page }) => {
    const cases = [
      { width: 390, cardWidth: 260, count: 4 },
      { width: 768, cardWidth: 282, count: 4 },
      { width: 960, cardWidth: 294, count: 8 },
      { width: 1920, cardWidth: 350, count: 8 },
      { width: 1440, cardWidth: 322, count: 8 },
    ];

    for (const item of cases) {
      await page.setViewportSize({ width: item.width, height: 900 });
      await expect(cards(page)).toHaveCount(item.count);

      const box = await cards(page).first().boundingBox();

      if (!box) {
        throw new Error("カードのサイズを取得できません");
      }

      expect(Math.abs(box.width - item.cardWidth)).toBeLessThan(2);

      await waitForMotionToStop(page);
      await expectContinuousGallery(page);
    }
  });

  test("カード幅が変化してもカード単位のスクロール位置を維持する", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 900 });
    await expect(cards(page)).toHaveCount(8);

    await page.mouse.move(180, 450);
    await page.mouse.wheel(0, 900);
    await waitForMotionToStop(page);

    const oldCardStep = await getCardStep(page);
    const before = (await getPhase(page)) / oldCardStep;

    await page.setViewportSize({ width: 768, height: 900 });
    await expect(cards(page)).toHaveCount(4);
    await waitForMotionToStop(page);

    const newCardStep = await getCardStep(page);
    const after = (await getPhase(page)) / newCardStep;

    expect(newCardStep).toBeLessThan(oldCardStep);

    const difference = Math.abs(after - before);
    expect(Math.min(difference, ORIGINAL_COUNT - difference)).toBeLessThan(0.12);

    await expectContinuousGallery(page);

    await page.setViewportSize({ width: 1920, height: 900 });
    await expect(cards(page)).toHaveCount(8);
    await waitForMotionToStop(page);

    const restored = (await getPhase(page)) / (await getCardStep(page));
    const restoredDifference = Math.abs(restored - before);

    expect(Math.min(restoredDifference, ORIGINAL_COUNT - restoredDifference)).toBeLessThan(0.12);

    await expectContinuousGallery(page);
  });

  test("小さい画面幅でもホイール操作で無限ループが途切れない", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await expect(cards(page)).toHaveCount(4);

    await expectContinuousGallery(page);

    await page.mouse.move(120, 450);

    for (let i = 0; i < 12; i++) {
      await page.mouse.wheel(0, 700);
    }

    await waitForMotionToStop(page);
    await expectContinuousGallery(page);

    for (let i = 0; i < 12; i++) {
      await page.mouse.wheel(0, -700);
    }

    await waitForMotionToStop(page);
    await expectContinuousGallery(page);
  });

  test("カード枚数が減るリサイズ後もキーボード操作を継続できる", async ({ page }) => {
    await page.keyboard.press("Tab");
    await expect(cardButtons(page).first()).toBeFocused();

    await page.setViewportSize({ width: 768, height: 900 });
    await expect(cardButtons(page)).toHaveCount(4);
    await expect(page.locator('main ul > li > button[tabindex="0"]')).toHaveCount(1);

    await page.keyboard.press("ArrowRight");

    await expect
      .poll(async () => (await getFocusedCard(page))?.label ?? "")
      .toBe("Project 2の詳細を表示");

    await waitForMotionToStop(page);
    await expectFocusedCardVisible(page);
  });
});
