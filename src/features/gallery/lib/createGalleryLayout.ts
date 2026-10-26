import type { GalleryData } from "../types";

export function createGalleryLayout(
  data: GalleryData[],
  width: number,
  cardWidth: number,
): GalleryData[] {
  const dataLength = data.length;

  if (dataLength === 0 || width <= 0 || cardWidth <= 0) return data;

  const widthCards = cardWidth + 20;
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
