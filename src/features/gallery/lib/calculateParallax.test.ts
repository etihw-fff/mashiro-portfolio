import { calculateParallax } from "./calculateParallax";

describe("カード位置に応じたパララックスの計算", () => {
  test("カードが画面右側に完全に隠れているとき0を返す", () => {
    const result = calculateParallax(1920, 350, 1920);
    expect(result).toBe(0);
  });

  test("カードが画面中央にあるとき50を返す", () => {
    const result = calculateParallax(1920, 350, 785);
    expect(result).toBe(50);
  });

  test("カードが画面左側に完全に隠れているとき100を返す", () => {
    const result = calculateParallax(1920, 350, -350);
    expect(result).toBe(100);
  });

  test("カードが画面左側へさらに移動しても100を超えない", () => {
    const result = calculateParallax(1920, 350, -500);
    expect(result).toBe(100);
  });

  test("カードが画面右側へさらに移動しても0未満にならない", () => {
    const result = calculateParallax(1920, 350, 2000);
    expect(result).toBe(0);
  });

  test("画面幅が0の場合は0を返す", () => {
    const result = calculateParallax(0, 350, 0);
    expect(result).toBe(0);
  });
});
