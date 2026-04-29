import type Anthropic from "@anthropic-ai/sdk";
import { callText, DESIGNER_SYSTEM_PROMPT, MODELS } from "./anthropic.ts";
import { getStyleKit } from "./styleKits/index.ts";
import { sectionTemplates } from "./sectionTemplates.ts";
import type { Brief, ConceptPlan, SourceData } from "./schemas.ts";

/**
 * Generate inner-<body> HTML for a single concept. Claude is given:
 *   - the concept plan (content)
 *   - the kit's class system, anti-patterns, layout shape
 *   - the resolved section template skeletons for this kit
 *   - the source data (so it can use real reviews, address, hours)
 *   - the asset filenames
 *
 * Claude is NEVER allowed to write CSS, <style>, or <link>. The CSS is composed
 * separately by composeStyles(). This is the single most important rule for
 * keeping Claude's default styles out of the output.
 */
export async function generateConceptHTML(
  concept: ConceptPlan,
  brief: Brief,
  source: SourceData,
  previousViolations?: string[],
): Promise<string> {
  const kit = getStyleKit(concept.styleKitId);

  const resolvedTemplates: Record<string, string> = {};
  for (const section of concept.sections) {
    const templateId = (kit.sectionTemplates as Record<string, string | undefined>)[section.type];
    if (!templateId) continue;
    const template = sectionTemplates[templateId];
    if (template) resolvedTemplates[section.type] = template;
  }

  const assetCatalog = [...source.assets.logos, ...source.assets.images].map((a) => ({
    filename: a.filename,
    category: a.category,
    orientation: a.orientation,
    caption: a.caption,
    mood: a.mood,
    suggestedUses: a.suggestedUses,
    subjectType: a.subjectType,
  }));

  const placeContext = {
    name: source.place.name,
    address: source.place.formattedAddress,
    rating: source.place.rating,
    reviewCount: source.place.reviewCount,
    reviews: source.place.reviews,
    googleMapsUri: source.place.googleMapsUri,
    mapEmbedUrl: buildMapEmbedUrl(source.place.formattedAddress, source.place.location),
    hours: source.place.openingHours,
    phone: source.place.phone,
    website: source.place.website,
  };

  const systemBlocks: Anthropic.TextBlockParam[] = [
    { type: "text", text: DESIGNER_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } },
  ];

  const html = await callText({
    model: MODELS.opus,
    systemBlocks,
    maxTokens: 8000,
    messages: [
      {
        role: "user",
        content: `Generate the inner-body HTML for the website concept below.

Style kit (${kit.id} — ${kit.label}, layout shape: ${kit.layoutShape}):
\`\`\`json
${JSON.stringify(
  {
    cssClassesAvailable: extractClassNames(kit.cssSkeleton),
    layoutShape: kit.layoutShape,
    palette: kit.palette,
    typography: { headlineStack: kit.typography.headlineStack, bodyStack: kit.typography.bodyStack },
    antiPatterns: kit.antiPatterns,
  },
  null,
  2,
)}
\`\`\`

Section template skeletons for this kit (use as the structural base for each section — replace {curlyBrace} placeholders with real content; keep the surrounding markup):
\`\`\`html
${Object.entries(resolvedTemplates)
  .map(([sectionType, tmpl]) => `<!-- TEMPLATE for section type: ${sectionType} -->\n${tmpl}`)
  .join("\n\n")}
\`\`\`

Concept plan (the actual content to use for each section, in order):
\`\`\`json
${JSON.stringify(concept, null, 2)}
\`\`\`

Brief (background — do not invent beyond this):
\`\`\`json
${JSON.stringify(brief, null, 2)}
\`\`\`

Place data (use real values for reviews, hours, address, phone):
\`\`\`json
${JSON.stringify(placeContext, null, 2)}
\`\`\`

Asset catalog — pick by caption/subjectType/suggestedUses, not just filename. Reference paths are "../assets/<filename>" because all three concepts share one asset folder:
\`\`\`json
${JSON.stringify(assetCatalog, null, 2)}
\`\`\`

${
  kit.layoutShape === "split-sidebar"
    ? `IMPORTANT: This kit uses a fixed sidebar layout. Wrap the entire output in:
<div class="layout">
  <aside class="sidebar">
    <div class="brandmark">${escapeHtml(brief.businessSummary.split(/[.,]/)[0] ?? "")}</div>
    <nav>
      <!-- one anchor link per section, like <a href="#about">About</a> -->
    </nav>
    <div class="meta">
      <p>${escapeHtml(source.place.formattedAddress ?? "")}</p>
      <p>${escapeHtml(source.place.phone ?? "")}</p>
    </div>
  </aside>
  <main class="main">
    <!-- all sections go here, each <section id="section-type"> -->
  </main>
</div>
`
    : `Wrap the body in a single <main> tag. Each section gets <section id="section-type"> for anchor links.`
}

Hard rules (in addition to the system prompt):
1. Output ONLY the inner-body markup — no <html>, <head>, <body>, <style>, <link>, <script> tags. Start with <main> or <div class="layout"> as appropriate; end with the closing tag.
2. Do not write any inline style="..." attributes EXCEPT where the section template skeleton uses one (e.g., grid-row, grid-column overrides).
3. Use only the CSS class names listed in cssClassesAvailable. If a class you want isn't there, use a simpler markup that the kit's existing classes cover.
4. Use real values from placeContext for hours, address, phone, mapEmbedUrl, googleMapsUri, reviews. For reviews, never paraphrase: quote text verbatim, attribute the author, link to googleMapsUri.
5. Reference assets as src="../assets/<filename>" (the assets folder is shared by all three concepts and lives one level above this concept's folder). Use only filenames from the asset catalog. Pick assets by their caption / subjectType / suggestedUses, not just filename. If no asset fits a slot, omit the figure rather than reusing one that doesn't match.
6. Honor every kit anti-pattern. Especially: no border-radius > 0, no box-shadow, no gradient, no Inter font (the CSS handles fonts — just don't add font-family overrides).
7. The page should feel like a finished concept, not a wireframe. Use real, specific copy from the concept plan.
${
  previousViolations && previousViolations.length > 0
    ? `\nYour previous attempt violated these rules — fix every one of them in this pass:\n${previousViolations.map((v) => `  · ${v}`).join("\n")}\n`
    : ""
}
Output the HTML now. No prose. No markdown fence. No explanation.`,
      },
    ],
  });

  return cleanHtmlOutput(html);
}

function extractClassNames(css: string): string[] {
  const matches = css.matchAll(/\.([a-zA-Z][\w-]*)/g);
  const set = new Set<string>();
  for (const m of matches) set.add(m[1]);
  return Array.from(set).sort();
}

function buildMapEmbedUrl(address?: string, location?: { lat: number; lng: number }): string | undefined {
  if (location) {
    const q = `${location.lat},${location.lng}`;
    return `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
  }
  if (address) {
    return `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
  }
  return undefined;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cleanHtmlOutput(raw: string): string {
  let out = raw.trim();
  // Strip any markdown fences if Claude added them despite instructions.
  const fenced = out.match(/^```(?:html)?\s*([\s\S]*?)\s*```$/);
  if (fenced) out = fenced[1].trim();
  // Strip any stray full-document tags Claude might have included.
  out = out.replace(/<!doctype[^>]*>/gi, "").trim();
  out = out.replace(/<\/?html[^>]*>/gi, "").trim();
  out = out.replace(/<head>[\s\S]*?<\/head>/gi, "").trim();
  out = out.replace(/<\/?body[^>]*>/gi, "").trim();
  // Strip any <style> or <link> the model snuck in.
  out = out.replace(/<style[\s\S]*?<\/style>/gi, "").trim();
  out = out.replace(/<link[^>]*>/gi, "").trim();
  return out;
}
