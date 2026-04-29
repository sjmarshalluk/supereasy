import { listStyleKits } from "./styleKits/index.ts";
import type { StyleKitId } from "./schemas.ts";

export interface KitSummary {
  id: StyleKitId;
  label: string;
  description: string;
  layoutShape: string;
  bg: string;
  ink: string;
  accent: string;
  surface?: string;
  headlineStack: string;
  bodyStack: string;
  sampleHeadline: string;
  headlineCase: "normal" | "uppercase" | "smallcaps";
}

const SAMPLE_HEADLINES: Record<StyleKitId, string> = {
  "warm-editorial": "From the orchard to your glass.",
  "modern-local": "Specialty coffee, made locally since 2014.",
  "craft-rustic": "Pressed by hand. Aged in oak.",
  "premium-minimal": "A studio with one philosophy.",
  "playful-friendly": "Come on in, we baked extra.",
  "bold-poster": "GOOD COFFEE. NO NONSENSE.",
};

export function getKitSummaries(): KitSummary[] {
  return listStyleKits().map((kit) => ({
    id: kit.id,
    label: kit.label,
    description: kit.description,
    layoutShape: kit.layoutShape,
    bg: kit.palette.bg,
    ink: kit.palette.ink,
    accent: kit.palette.accent,
    surface: kit.palette.surface,
    headlineStack: kit.typography.headlineStack,
    bodyStack: kit.typography.bodyStack,
    sampleHeadline: SAMPLE_HEADLINES[kit.id],
    headlineCase: kit.typography.headlineCase,
  }));
}
