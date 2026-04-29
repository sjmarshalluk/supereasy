import { z } from "zod";

export const SectionType = z.enum([
  "hero",
  "about",
  "services",
  "menu",
  "reviews",
  "gallery",
  "map",
  "hours",
  "contact",
  "cta",
  "instagram",
  "faq",
]);
export type SectionType = z.infer<typeof SectionType>;

export const LayoutShape = z.enum([
  "editorial-vertical",
  "split-sidebar",
  "magazine-spread",
  "asymmetric-grid",
  "centered-classical",
  "poster-blocks",
]);
export type LayoutShape = z.infer<typeof LayoutShape>;

export const StyleKitId = z.enum([
  "warm-editorial",
  "modern-local",
  "craft-rustic",
  "premium-minimal",
  "playful-friendly",
  "bold-poster",
]);
export type StyleKitId = z.infer<typeof StyleKitId>;

export const ClientInput = z.object({
  name: z.string().min(1),
  location: z.string().min(1),
  websiteUrl: z.string().url().optional(),
  businessType: z.string().optional(),
  tone: z.string().optional(),
  sections: z.array(SectionType).min(1),
  styleKits: z.array(StyleKitId).length(3),
  notes: z.string().optional(),
});
export type ClientInput = z.infer<typeof ClientInput>;

export const PlaceReview = z.object({
  authorName: z.string().optional(),
  rating: z.number().optional(),
  text: z.string().optional(),
  publishedTime: z.string().optional(),
  relativeTime: z.string().optional(),
});
export type PlaceReview = z.infer<typeof PlaceReview>;

export const PlaceData = z.object({
  placeId: z.string().optional(),
  name: z.string().optional(),
  formattedAddress: z.string().optional(),
  location: z.object({ lat: z.number(), lng: z.number() }).optional(),
  rating: z.number().optional(),
  reviewCount: z.number().optional(),
  reviews: z.array(PlaceReview).default([]),
  businessStatus: z.string().optional(),
  website: z.string().optional(),
  phone: z.string().optional(),
  openingHours: z.array(z.string()).default([]),
  googleMapsUri: z.string().optional(),
  primaryType: z.string().optional(),
  types: z.array(z.string()).default([]),
  editorialSummary: z.string().optional(),
});
export type PlaceData = z.infer<typeof PlaceData>;

export const AssetItem = z.object({
  filename: z.string(),
  relativePath: z.string(),
  category: z.enum(["logo", "image", "brand"]),
  width: z.number().optional(),
  height: z.number().optional(),
  orientation: z.enum(["landscape", "portrait", "square"]).optional(),
  format: z.string().optional(),
  likelyUse: z.string().optional(),
  caption: z.string().optional(),
  mood: z.string().optional(),
  dominantColors: z.array(z.string()).optional(),
  suggestedUses: z.array(z.string()).optional(),
  subjectType: z.string().optional(),
  dbId: z.string().optional(),
  r2Key: z.string().optional(),
});
export type AssetItem = z.infer<typeof AssetItem>;

export const AssetIndex = z.object({
  logos: z.array(AssetItem).default([]),
  images: z.array(AssetItem).default([]),
  brand: z.array(AssetItem).default([]),
  brandNotes: z.string().optional(),
});
export type AssetIndex = z.infer<typeof AssetIndex>;

export const SourceData = z.object({
  client: ClientInput,
  place: PlaceData,
  assets: AssetIndex,
  fetchedAt: z.string(),
});
export type SourceData = z.infer<typeof SourceData>;

export const Brief = z.object({
  businessSummary: z.string(),
  audience: z.array(z.string()),
  positioning: z.string(),
  proofPoints: z.array(z.string()),
  contentSections: z.array(SectionType),
  voice: z.string(),
  sourceWarnings: z.array(z.string()).default([]),
});
export type Brief = z.infer<typeof Brief>;

export const SectionContent = z.object({
  type: SectionType,
  goal: z.string(),
  headline: z.string().optional(),
  body: z.string().optional(),
  bullets: z.array(z.string()).optional(),
  ctaText: z.string().optional(),
  ctaHref: z.string().optional(),
  assetSuggestions: z.array(z.string()).default([]),
  notes: z.string().optional(),
});
export type SectionContent = z.infer<typeof SectionContent>;

export const ConceptPlan = z.object({
  conceptName: z.string(),
  styleKitId: StyleKitId,
  designIntent: z.string(),
  sections: z.array(SectionContent),
  accentOverride: z.string().optional(),
});
export type ConceptPlan = z.infer<typeof ConceptPlan>;

export const ConceptPlans = z.object({
  concepts: z.array(ConceptPlan).length(3),
});
export type ConceptPlans = z.infer<typeof ConceptPlans>;

export const Typography = z.object({
  headlineStack: z.string(),
  bodyStack: z.string(),
  headlineWeight: z.number(),
  bodyWeight: z.number(),
  headlineLineHeight: z.number(),
  bodyLineHeight: z.number(),
  headlineLetterSpacing: z.string(),
  bodyLetterSpacing: z.string(),
  bodySize: z.string(),
  scale: z.array(z.number()),
  headlineCase: z.enum(["normal", "uppercase", "smallcaps"]).default("normal"),
});
export type Typography = z.infer<typeof Typography>;

export const Palette = z.object({
  bg: z.string(),
  ink: z.string(),
  accent: z.string(),
  rule: z.string(),
  muted: z.string(),
  surface: z.string().optional(),
});
export type Palette = z.infer<typeof Palette>;

export const StyleKit = z.object({
  id: StyleKitId,
  label: z.string(),
  description: z.string(),
  layoutShape: LayoutShape,
  typography: Typography,
  palette: Palette,
  gridSystem: z.object({
    columns: z.number(),
    gutter: z.number(),
    maxWidth: z.number(),
  }),
  rhythm: z.object({
    sectionGap: z.number(),
    blockGap: z.number(),
  }),
  cssSkeleton: z.string(),
  antiPatterns: z.array(z.string()),
  sectionTemplates: z.record(SectionType, z.string()),
});
export type StyleKit = z.infer<typeof StyleKit>;
