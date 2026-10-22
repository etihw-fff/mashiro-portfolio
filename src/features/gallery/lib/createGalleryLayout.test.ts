import type { GalleryData } from "../types";

import { createGalleryLayout } from "./createGalleryLayout";

const galleryData: GalleryData[] = [
  { id: 1, title: "Project 1", src: "/works/works1.webp", url: "https://example.com" },
  { id: 2, title: "Project 2", src: "/works/works2.webp", url: "https://example.com" },
  { id: 3, title: "Project 3", src: "/works/works3.webp", url: "https://example.com" },
  { id: 4, title: "Project 4", src: "/works/works4.webp", url: "https://example.com" },
];

describe("画面幅と作品数に応じたレイアウト生成", () => {
  test("4作品 / 390px のときは4枚（1ループ分）になり、順序が正しいこと", () => {
    const result = createGalleryLayout(galleryData, 390);

    expect(result).toEqual(galleryData);
  });

  test("4作品 / 1920px のときは8枚（2ループ分）になり、順序が正しいこと", () => {
    const result = createGalleryLayout(galleryData, 1920);

    expect(result).toEqual([...galleryData, ...galleryData]);
  });

  test("4作品 / 3840px のときは12枚（3ループ分）になり、順序が正しいこと", () => {
    const result = createGalleryLayout(galleryData, 3840);

    expect(result).toEqual([...galleryData, ...galleryData, ...galleryData]);
  });

  test("0作品 / 1920px のときは空配列になること", () => {
    const emptyData: GalleryData[] = [];
    const result = createGalleryLayout(emptyData, 1920);

    expect(result).toEqual([]);
  });
});
