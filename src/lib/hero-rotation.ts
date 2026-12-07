export const HERO_LAST_SLIDE_KEY = "whisly:last-hero-slide";

/** Pick a fresh opening photo, avoiding an immediate repeat after a known visit. */
export function nextHeroSlide(lastSlide: number | null, slideCount: number, random = Math.random): number {
  if (slideCount <= 1) return 0;
  const randomIndex = Math.min(slideCount - 1, Math.floor(random() * slideCount));
  if (lastSlide === null || !Number.isInteger(lastSlide) || lastSlide < 0 || lastSlide >= slideCount) {
    return randomIndex;
  }
  const offset = 1 + Math.floor(random() * (slideCount - 1));
  return (lastSlide + offset) % slideCount;
}
