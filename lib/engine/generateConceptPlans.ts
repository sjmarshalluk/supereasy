import { ConceptPlans, type Brief, type SourceData } from "./schemas.ts";
import { callJson, MODELS } from "./anthropic.ts";
import { getStyleKit } from "./styleKits/index.ts";

/**
 * Generate three concept plans — one per chosen style kit. Each plan provides the
 * section-level content (headline, body, ctas, asset suggestions) that will be
 * dropped into the kit's HTML templates downstream.
 */
export async function generateConceptPlans(brief: Brief, source: SourceData): Promise<ConceptPlans> {
  const kits = source.client.styleKits.map((id) => {
    const kit = getStyleKit(id);
    return {
      id: kit.id,
      label: kit.label,
      description: kit.description,
      layoutShape: kit.layoutShape,
      voiceCues: kit.antiPatterns.slice(0, 4),
    };
  });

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
    schema: ConceptPlans,
    maxTokens: 6000,
    messages: [
      {
        role: "user",
        content: `Produce three distinct one-page website concept plans for the business in this brief. Each concept maps to one of the three style kits provided. Each concept must:

- Use exactly the sections in brief.contentSections, in that order
- Tailor headlines, body copy, and CTAs to the kit's layoutShape and voice
- Reference assets only by filename from the provided index — never invent filenames
- Stay grounded in the brief; no invented facts

Output a single JSON object matching this exact shape:

{
  "concepts": [
    {
      "conceptName": "short evocative name (3-5 words)",
      "styleKitId": "<<one of the styleKits ids>>",
      "designIntent": "1-2 sentences explaining how this concept differs from the other two",
      "sections": [
        {
          "type": "<<section id>>",
          "goal": "1 sentence — what the section needs to accomplish for this concept",
          "headline": "the actual headline text",
          "body": "the actual body copy (1-3 short paragraphs separated by \\n\\n) — tailored to this kit's voice",
          "bullets": ["only when the section template needs a list"],
          "ctaText": "if applicable",
          "ctaHref": "tel:...  or  https://...  or  #section-id",
          "assetSuggestions": ["filename1.jpg"],
          "notes": "anything the HTML generator should know"
        }
      ],
      "accentOverride": "optional — only if this specific concept needs a different accent hex than the kit default"
    },
    { /* concept 2 */ },
    { /* concept 3 */ }
  ]
}

Critical rules:
- The three concepts must read as genuinely different products. Different headlines, different framing, different proof-point selection. They share the brief but should not feel like variants of one design.
- Match each concept's voice to its kit. warm-editorial = essayistic and place-aware. modern-local = direct and pragmatic. craft-rustic = process-focused and tactile. premium-minimal = restrained, confident, almost terse. playful-friendly = warm, charming, a little hand-printed. bold-poster = declarative, all-caps energy, declarative statements.
- bullets, ctaText, ctaHref, assetSuggestions, notes, accentOverride are all optional — omit when not relevant rather than padding.
- Do not write HTML. Plain copy strings only.

Brief:
\`\`\`json
${JSON.stringify(brief, null, 2)}
\`\`\`

Style kits:
\`\`\`json
${JSON.stringify(kits, null, 2)}
\`\`\`

Available assets:
\`\`\`json
${JSON.stringify(assets, null, 2)}
\`\`\``,
      },
    ],
  });
}
