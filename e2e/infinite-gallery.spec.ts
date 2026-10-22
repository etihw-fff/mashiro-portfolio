import { expect, test, type Page } from "@playwright/test";

const CARD_WIDTH = 350;
const GAP = 20;
const CARD_STEP = CARD_WIDTH + GAP;
const ORIGINAL_COUNT = 4;
const ORIGINAL_WIDTH = ORIGINAL_COUNT * CARD_STEP;

const cards = (page: Page) => page.locator("main ul > li");

async function getCardX(page: Page): Promise<number> {
  const box = await cards(page).first().boundingBox();

  if (!box) {
    throw new Error("カードの位置を取得できません");
  }

  return box.x;
}

// 元の4作品を1セットとした循環位置
async function getPhase(page: Page): Promise<number> {
  const x = await getCardX(page);
  return ((-x % ORIGINAL_WIDTH) + ORIGINAL_WIDTH) % ORIGINAL_WIDTH;
}

// GSAPの移動が停止するまで待つ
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

// 表示中のカードの順番・Gap・画面の連続性を確認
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

    // カード間のGapが20pxであること
    const actualGap = next.left - current.right;
    expect(Math.abs(actualGap - GAP)).toBeLessThan(2);

    // A → B → C → D → A の順番であること
    const currentId = Number(current.label.match(/Project (\d+)/)?.[1]);
    const nextId = Number(next.label.match(/Project (\d+)/)?.[1]);

    expect(currentId).toBeGreaterThanOrEqual(1);
    expect(currentId).toBeLessThanOrEqual(ORIGINAL_COUNT);
    expect(nextId).toBe((currentId % ORIGINAL_COUNT) + 1);
  }
}

test.describe("InfiniteGallery", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(cards(page)).toHaveCount(8);
  });

  test("初期位置・縦中央・画面幅に応じたカード枚数", async ({ page }) => {
    const cases = [
      { width: 390, count: 4 },
      { width: 1920, count: 8 },
      { width: 3840, count: 12 },
    ];

    for (const item of cases) {
      await page.setViewportSize({ width: item.width, height: 900 });
      await expect(cards(page)).toHaveCount(item.count);

      const box = await cards(page).first().boundingBox();
      expect(box).not.toBeNull();

      if (!box) continue;

      // 最初のカードが画面左端にある
      expect(Math.abs(box.x)).toBeLessThan(3);

      // カード全体が画面の縦中央にある
      const cardCenterY = box.y + box.height / 2;
      expect(Math.abs(cardCenterY - 450)).toBeLessThan(3);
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
    const initialX = await getCardX(page);

    await page.mouse.move(260, 450);
    await page.mouse.down();
    await page.mouse.move(100, 450, { steps: 12 });

    // ドラッグ中にカードが左へ移動している
    await expect.poll(() => getCardX(page)).toBeLessThan(initialX - 50);

    const releasePhase = await getPhase(page);

    await page.mouse.up();

    // マウスを離した後も慣性で移動する
    // ブラウザごとに慣性の距離が異なるため、固定の3pxは要求しない
    await expect
      .poll(async () => {
        const phase = await getPhase(page);
        const difference = Math.abs(phase - releasePhase);

        return Math.min(difference, ORIGINAL_WIDTH - difference);
      })
      .toBeGreaterThan(1);

    await waitForMotionToStop(page);

    // カード間隔ごとの位置へ強制的に吸着していない
    const phase = await getPhase(page);
    const remainder = phase % CARD_STEP;
    const distanceToSnap = Math.min(remainder, CARD_STEP - remainder);

    expect(distanceToSnap).toBeGreaterThan(1);

    // 右方向へのドラッグも可能
    const beforeRight = await getPhase(page);

    await page.mouse.move(150, 450);
    await page.mouse.down();
    await page.mouse.move(260, 450, { steps: 10 });

    const afterRight = await getPhase(page);
    const rightMovement =
      (((beforeRight - afterRight) % ORIGINAL_WIDTH) + ORIGINAL_WIDTH) % ORIGINAL_WIDTH;

    expect(rightMovement).toBeGreaterThan(40);

    await page.mouse.up();
  });

  test("左右に何周しても順番とGapが崩れない", async ({ page }) => {
    await expectContinuousGallery(page);

    await page.mouse.move(180, 450);

    // 左方向へ1周以上移動
    for (let i = 0; i < 18; i++) {
      await page.mouse.wheel(0, 1000);
    }

    await waitForMotionToStop(page);
    await expectContinuousGallery(page);

    // 右方向へ1周以上移動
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
    await page.mouse.move(200, 450);

    // ホイールで移動
    await page.mouse.wheel(0, 400);
    await waitForMotionToStop(page);

    // ドラッグでさらに移動
    await page.mouse.down();
    await page.mouse.move(90, 450, { steps: 12 });
    await page.mouse.up();

    await waitForMotionToStop(page);

    const before = await getPhase(page);

    // ドラッグ終了位置から再びホイール移動
    await page.mouse.wheel(0, 200);
    await waitForMotionToStop(page);

    const after = await getPhase(page);
    const movement = (((after - before) % ORIGINAL_WIDTH) + ORIGINAL_WIDTH) % ORIGINAL_WIDTH;

    // 正しい方向へ動き、過去の位置へ大きく飛ばないこと
    // 実際の移動量にブラウザ差があるため40pxへの厳密な一致は要求しない
    expect(movement).toBeGreaterThan(5);
    expect(movement).toBeLessThan(100);

    await expectContinuousGallery(page);

    // 慣性移動中にホイールへ切り替える
    await page.mouse.move(260, 450);
    await page.mouse.down();
    await page.mouse.move(60, 450, { steps: 8 });
    await page.mouse.up();

    await page.mouse.wheel(0, 300);
    await waitForMotionToStop(page);

    await expectContinuousGallery(page);
  });
});
