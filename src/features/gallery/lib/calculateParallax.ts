export function calculateParallax(viewportWidth: number, cardWidth: number, cardX: number): number {
  if (viewportWidth <= 0 || cardWidth <= 0) return 0;

  const objectPositionX = ((viewportWidth - cardX) / (viewportWidth + cardWidth)) * 100;

  return Math.max(0, Math.min(100, objectPositionX));
}
