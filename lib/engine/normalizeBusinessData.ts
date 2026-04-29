import type { PlaceData, PlaceReview } from "./schemas.ts";

/**
 * Pure JS normalization of Places data — no LLM.
 * - Picks the top reviews by signal (length × rating).
 * - Caps reviews to 3 to keep brief generation costs bounded.
 * - Trims whitespace and removes empty review text.
 */
export function normalizePlace(place: PlaceData): PlaceData {
  const cleaned: PlaceReview[] = (place.reviews ?? [])
    .map((r): PlaceReview => ({
      ...r,
      text: r.text?.trim(),
      authorName: r.authorName?.trim(),
    }))
    .filter((r) => Boolean(r.text && r.text.length > 40));

  const ranked = cleaned
    .map((r) => ({ r, score: scoreReview(r) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ r }) => r);

  return {
    ...place,
    reviews: ranked,
    types: dedupe(place.types),
  };
}

function scoreReview(r: PlaceReview): number {
  const lenScore = Math.min((r.text?.length ?? 0) / 220, 1);
  const ratingScore = r.rating ? r.rating / 5 : 0.6;
  return lenScore * 0.6 + ratingScore * 0.4;
}

function dedupe<T>(arr: T[] | undefined): T[] {
  if (!arr) return [];
  return Array.from(new Set(arr));
}
