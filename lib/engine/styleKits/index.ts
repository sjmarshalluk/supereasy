import type { StyleKit, StyleKitId } from "../schemas.ts";
import { warmEditorial } from "./warmEditorial.ts";
import { modernLocal } from "./modernLocal.ts";
import { craftRustic } from "./craftRustic.ts";
import { premiumMinimal } from "./premiumMinimal.ts";
import { playfulFriendly } from "./playfulFriendly.ts";
import { boldPoster } from "./boldPoster.ts";

export const styleKits: Record<StyleKitId, StyleKit> = {
  "warm-editorial": warmEditorial,
  "modern-local": modernLocal,
  "craft-rustic": craftRustic,
  "premium-minimal": premiumMinimal,
  "playful-friendly": playfulFriendly,
  "bold-poster": boldPoster,
};

export function getStyleKit(id: StyleKitId): StyleKit {
  const kit = styleKits[id];
  if (!kit) throw new Error(`Unknown style kit: ${id}`);
  return kit;
}

export function listStyleKits(): StyleKit[] {
  return Object.values(styleKits);
}
