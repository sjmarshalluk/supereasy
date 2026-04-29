import type { ConceptPlan, StyleKit } from "./schemas.ts";

/**
 * Build the final styles.css for a concept. Pure function — no LLM, no IO.
 *
 * The kit's cssSkeleton already declares the :root variables, typography rules,
 * layout primitives and component classes. We append a small overrides block for
 * concept-specific tokens (currently: accent color override) and a print-/font-
 * loading preface.
 *
 * Claude is never allowed to write CSS, which is why this composer exists.
 */
export function composeStyles(kit: StyleKit, concept: ConceptPlan): string {
  const overrides: string[] = [];

  if (concept.accentOverride && concept.accentOverride !== kit.palette.accent) {
    overrides.push(`:root { --accent: ${concept.accentOverride}; }`);
  }

  const header = `/*
 * ${concept.conceptName}
 * Style kit: ${kit.label} (${kit.id})
 * Layout shape: ${kit.layoutShape}
 *
 * This file is composed deterministically from the style kit. Do not edit by hand.
 */`;

  return [header, kit.cssSkeleton, overrides.join("\n")].filter(Boolean).join("\n\n");
}
