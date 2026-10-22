import type { GalleryData } from "../types";

export function createGalleryLayout(data: GalleryData[], width: number): GalleryData[] {
  const dataLength = data.length;

  if (dataLength === 0) return [];

  const widthCards = 350 + 20;
  const totalWidthCards = dataLength * widthCards;

  let num = 1;

  while (totalWidthCards * num < width + widthCards) {
    num += 1;
  }

  const result: GalleryData[] = [];

  for (let i = 0; i < num; i++) {
    result.push(...data);
  }

  return result;
}
