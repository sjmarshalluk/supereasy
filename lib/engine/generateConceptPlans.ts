import { ConceptPlan, type Brief, type SourceData } from "./schemas.ts";
import { callJson, MODELS } from "./anthropic.ts";
import { getStyleKit } from "./styleKits/index.ts";

/**
 * Generate a single one-page website concept plan for the chosen style kit.
 * Returns the section-level content (headline, body, ctas, asset suggestions)
 * that will be dropped into the kit's HTML templates downstream.
 */
export async function generateConceptPlans(brief: Brief, source: SourceData): Promise<ConceptPlan> {
  const kit = getStyleKit(source.client.styleKit);
  const kitSummary = {
    id: kit.id,
    label: kit.label,
    description: kit.description,
    layoutShape: kit.layoutShape,
    voiceCues: kit.antiPatterns.slice(0, 4),
  };

  const assets = {
    logos: source.assets.logos.map((a) => a.filename),
    images: source.assets.images.map((a) => ({
      filename: a.filename,
      orientation: a.orientation,
      caption: a.caption,
      mood: a.mood,
      subjectType: a.subjectType,
      suggestedUses: a.suggestedUses,
      dominantColors: a.dominantColors,
    })),
  };

  return callJson({
    model: MODELS.opus,
    schema: ConceptPlan,
    maxTokens: 4000,
    messages: [
      {
        role: "user",
        content: `Produce one excellent one-page website concept plan for the business in this brief, using the chosen style kit. The concept must:

- Use exactly the sections in brief.contentSections, in that order
- Tailor headlines, body copy, and CTAs to the kit's layoutShape and voice
- Reference assets only by filename from the provided index — never invent filenames
- Stay grounded in the brief; no invented facts

Output a single JSON object matching this exact shape:

{
  "conceptName": "short evocative name (3-5 words) that captures this site's identity",
  "styleKitId": "${kit.id}",
  "designIntent": "1-2 sentences explaining the editorial angle of this concept — what's the through-line",
  "sections": [
    {
      "type": "<<section id>>",
      "goal": "1 sentence — what the section needs to accomplish",
      "headline": "the actual headline text",
      "body": "the actual body copy (1-3 short paragraphs separated by \\n\\n) — tailored to this kit's voice",
      "bullets": ["only when the section template needs a list"],
      "ctaText": "if applicable",
      "ctaHref": "tel:...  or  https://...  or  #section-id",
      "assetSuggestions": ["filename1.jpg"],
      "notes": "anything the HTML generator should know"
    }
  ],
  "accentOverride": "optional — only if this concept needs a different accent hex than the kit default"
}

Critical rules:
- styleKitId MUST be exactly "${kit.id}" — do not pick a different kit.
- Match the voice to the kit. warm-editorial = essayistic and place-aware. modern-local = direct and pragmatic. craft-rustic = process-focused and tactile. premium-minimal = restrained, confident, almost terse. playful-friendly = warm, charming, a little hand-printed. bold-poster = declarative, all-caps energy, declarative statements.
- This is the ONE concept the customer receives — make it specific, confident, and grounded in the brief. Don't hedge with generic copy.
- bullets, ctaText, ctaHref, assetSuggestions, notes, accentOverride are all optional — omit when not relevant rather than padding.
- Do not write HTML. Plain copy strings only.

Brief:
\`\`\`json
${JSON.stringify(brief, null, 2)}
\`\`\`

Style kit:
\`\`\`json
${JSON.stringify(kitSummary, null, 2)}
\`\`\`

Available assets:
\`\`\`json
${JSON.stringify(assets, null, 2)}
\`\`\``,
      },
    ],
  });
}
