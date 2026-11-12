import type { GalleryData } from "../types";

import works1 from "@/assets/works/works1.webp";
import works2 from "@/assets/works/works2.webp";
import works3 from "@/assets/works/works3.webp";
import works4 from "@/assets/works/works4.webp";

import { createGalleryLayout } from "./createGalleryLayout";

const galleryData: GalleryData[] = [
  { id: 1, title: "Project 1", src: works1, url: "https://example.com" },
  { id: 2, title: "Project 2", src: works2, url: "https://example.com" },
  { id: 3, title: "Project 3", src: works3, url: "https://example.com" },
  { id: 4, title: "Project 4", src: works4, url: "https://example.com" },
];

describe("画面幅と作品数に応じたレイアウト生成", () => {
  test("4作品 / 390px / カード幅260pxでは4枚になり、順序が正しいこと", () => {
    const result = createGalleryLayout(galleryData, 390, 260);

    expect(result).toEqual(galleryData);
  });

  test("4作品 / 768px / カード幅282pxでは4枚になること", () => {
    const result = createGalleryLayout(galleryData, 768, 282);

    expect(result).toEqual(galleryData);
  });

  test("4作品 / 960px / カード幅294pxでは8枚になること", () => {
    const result = createGalleryLayout(galleryData, 960, 294);

    expect(result).toEqual([...galleryData, ...galleryData]);
  });

  test("4作品 / 1440px / カード幅322pxでは8枚になること", () => {
    const result = createGalleryLayout(galleryData, 1440, 322);

    expect(result).toEqual([...galleryData, ...galleryData]);
  });

  test("4作品 / 1920px / カード幅350pxでは8枚になり、順序が正しいこと", () => {
    const result = createGalleryLayout(galleryData, 1920, 350);

    expect(result).toEqual([...galleryData, ...galleryData]);
  });

  test("4作品 / 3840px / カード幅350pxでは12枚になり、順序が正しいこと", () => {
    const result = createGalleryLayout(galleryData, 3840, 350);

    expect(result).toEqual([...galleryData, ...galleryData, ...galleryData]);
  });

  test("作品が0枚なら空配列になること", () => {
    const result = createGalleryLayout([], 1920, 350);

    expect(result).toEqual([]);
  });

  test("カード幅をまだ計測できていない場合は元の作品を返すこと", () => {
    const result = createGalleryLayout(galleryData, 1440, 0);

    expect(result).toEqual(galleryData);
  });

  test("画面幅がまだ取得できていない場合は元の作品を返すこと", () => {
    const result = createGalleryLayout(galleryData, 0, 350);

    expect(result).toEqual(galleryData);
  });
});
