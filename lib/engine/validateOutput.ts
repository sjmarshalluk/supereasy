/**
 * Regex-based smell test for "Claude default style" leaks in generated HTML.
 * This does not block — it warns to console so prompts/kits can be tightened
 * if certain patterns keep slipping through.
 */
export interface ValidationWarning {
  rule: string;
  match: string;
  line?: number;
}

const RULES: Array<{ name: string; pattern: RegExp; reason: string }> = [
  {
    name: "border-radius > 0",
    pattern: /border-radius\s*:\s*(?!0(?:px|em|rem|%)?\s*[;}])([0-9]+(?:px|em|rem|%))/gi,
    reason: "Kits forbid rounded corners; CSS skeleton already sets border-radius:0.",
  },
  {
    name: "box-shadow",
    pattern: /box-shadow\s*:/gi,
    reason: "Box-shadow is a default-Claude tell; kits use hairline rules instead.",
  },
  {
    name: "gradient background",
    pattern: /(linear-gradient|radial-gradient|conic-gradient)\s*\(/gi,
    reason: "Gradients are forbidden across all kits.",
  },
  {
    name: "Inter / Roboto / Open Sans font-family",
    pattern: /font-family\s*:[^;]*\b(Inter|Roboto|Open Sans|Poppins)\b/gi,
    reason: "These fonts are explicit anti-patterns; kits define their own stacks.",
  },
  {
    name: "<style> tag",
    pattern: /<style[\s>]/gi,
    reason: "Claude must never write CSS; styles come from composeStyles().",
  },
  {
    name: "<link rel=stylesheet>",
    pattern: /<link[^>]+stylesheet/gi,
    reason: "Claude must not introduce external stylesheets.",
  },
  {
    name: "Tailwind utility class",
    pattern: /\bclass\s*=\s*"[^"]*\b(?:rounded(?:-[a-z0-9]+)?|shadow-(?:sm|md|lg|xl|2xl)|bg-gradient-to-[a-z]+|grid-cols-\d+|flex-col|space-y-\d+)\b/gi,
    reason: "Tailwind utility classes are not in the kit CSS — output should use kit classes only.",
  },
  {
    name: "emoji as ornament",
    pattern: /(🎉|✨|🚀|🌟|⭐|🔥|💫|🎯|👋)/g,
    reason: "Emoji are an anti-pattern across all kits.",
  },
];

export function validateHTML(html: string): ValidationWarning[] {
  const warnings: ValidationWarning[] = [];
  for (const rule of RULES) {
    const matches = html.matchAll(rule.pattern);
    for (const m of matches) {
      warnings.push({ rule: rule.name, match: m[0].slice(0, 80) });
    }
  }
  return warnings;
}

export function reportWarnings(label: string, warnings: ValidationWarning[]): void {
  if (warnings.length === 0) {
    console.log(`  ✓ ${label}: no anti-pattern leaks detected`);
    return;
  }
  console.warn(`  ⚠ ${label}: ${warnings.length} anti-pattern leak(s)`);
  for (const w of warnings) {
    console.warn(`    · ${w.rule} → ${w.match}`);
  }
}
