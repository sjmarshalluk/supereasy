import { Brief, type SourceData } from "./schemas.ts";
import { callJson, MODELS } from "./anthropic.ts";

export async function generateBrief(source: SourceData): Promise<Brief> {
  const userPayload = {
    client: source.client,
    place: {
      name: source.place.name,
      address: source.place.formattedAddress,
      rating: source.place.rating,
      reviewCount: source.place.reviewCount,
      types: source.place.types,
      primaryType: source.place.primaryType,
      editorialSummary: source.place.editorialSummary,
      website: source.place.website,
      reviews: source.place.reviews?.map((r) => ({ text: r.text, rating: r.rating })),
      hours: source.place.openingHours,
    },
    notes: source.assets.brandNotes,
    suppliedImages: source.assets.images.map((a) => ({
      filename: a.filename,
      caption: a.caption,
      mood: a.mood,
      subjectType: a.subjectType,
    })),
    selectedSections: source.client.sections,
  };

  return callJson({
    model: MODELS.opus,
    schema: Brief,
    maxTokens: 2048,
    messages: [
      {
        role: "user",
        content: `Produce a normalized business brief for the small business below. The brief becomes the basis for three different one-page website concepts.

Output a single JSON object matching this exact shape (no extra keys, no prose):

{
  "businessSummary": "2-3 sentences describing what the business is and what makes it credible",
  "audience": ["short string", "short string", "short string"],
  "positioning": "1 sentence positioning — what this business uniquely offers in its category",
  "proofPoints": ["3-6 short, specific, verifiable proof points pulled from the source data"],
  "contentSections": [<<exact section ids from selectedSections, in suggested order>>],
  "voice": "1-2 sentences describing the writing voice for this brand",
  "sourceWarnings": ["any data gaps the designer should know about — e.g., menu not in Places data, Instagram requires manual embed"]
}

Hard rules:
- Do not invent facts. If the data doesn't support a claim, omit it. Use only fields in the input below.
- proofPoints must be specific (numeric ratings, named features, real attributes) — not generic ("great service", "high quality").
- contentSections must be a reordering of the user's selectedSections list, never a different list.
- Voice should be inferred from the editorialSummary, reviews, and tone field — not invented.

Input:
\`\`\`json
${JSON.stringify(userPayload, null, 2)}
\`\`\``,
      },
    ],
  });
}
