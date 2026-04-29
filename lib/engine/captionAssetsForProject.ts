import { eq } from "drizzle-orm";
import sharp from "sharp";
import { z } from "zod";
import type Anthropic from "@anthropic-ai/sdk";
import { db } from "@/lib/db/client.ts";
import { assets } from "@/lib/db/schema.ts";
import { getObjectBuffer } from "@/lib/r2.ts";
import { callJson, MODELS } from "./anthropic.ts";
import type { AssetIndex, AssetItem } from "./schemas.ts";

const Caption = z.object({
  caption: z.string(),
  mood: z.string(),
  dominantColors: z.array(z.string()).max(4),
  suggestedUses: z.array(z.string()),
  subjectType: z.string(),
});
type Caption = z.infer<typeof Caption>;

const VISION_SYSTEM = `You analyze a single photograph for a small-business website designer. Look at the image carefully and return a tight, concrete description that helps the designer decide where the image fits and what tone it sets. No marketing language. No invented context.`;

const CAPTION_PROMPT = `Look at this image (filename: {filename}). Return a JSON object with this exact shape — no prose, no code fences:

{
  "caption": "1-2 sentences. What is literally in the image. Concrete subjects, setting, time-of-day, framing.",
  "mood": "3-6 short adjectives separated by commas",
  "dominantColors": ["#hex", "#hex", "#hex"],
  "suggestedUses": ["one or more of: hero, about, gallery, services, menu, contact, map, cta, portrait-detail, texture-detail"],
  "subjectType": "one of: interior, exterior, product, food, drink, people, landscape, detail, logo, abstract, other"
}

Be specific. The designer will use this to match images to page sections.`;

/**
 * For each image asset on this project that doesn't yet have a caption,
 * call the vision model and persist the caption to the DB. Returns the
 * resulting AssetIndex (with all captions populated) and runs reclassification:
 * a row vision-tagged "logo" gets its category flipped, vice versa.
 *
 * Bounded concurrency (4 in flight) and per-asset error handling so one bad
 * image doesn't take down the run.
 */
export async function captionAssetsForProject(
  projectId: string,
  index: AssetIndex,
): Promise<AssetIndex> {
  const candidates = [...index.logos, ...index.images].filter(
    (a) => a.format !== "svg" && !a.caption && a.r2Key,
  );

  if (candidates.length === 0) return index;

  let captionedCount = 0;
  const queue = [...candidates];

  async function worker() {
    while (queue.length > 0) {
      const asset = queue.shift();
      if (!asset || !asset.r2Key || !asset.dbId) return;
      try {
        const buf = await getObjectBuffer(asset.r2Key);
        const resized = await sharp(buf)
          .resize({ width: 1024, height: 1024, fit: "inside", withoutEnlargement: true })
          .jpeg({ quality: 80 })
          .toBuffer();
        const base64 = resized.toString("base64");

        const c = await callJson({
          model: MODELS.haiku,
          schema: Caption,
          maxTokens: 600,
          systemBlocks: [{ type: "text", text: VISION_SYSTEM }],
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "image",
                  source: { type: "base64", media_type: "image/jpeg", data: base64 },
                } as Anthropic.ImageBlockParam,
                {
                  type: "text",
                  text: CAPTION_PROMPT.replace("{filename}", asset.filename),
                },
              ],
            },
          ],
        });

        applyCaption(asset, c);
        await db.update(assets).set({ caption: c }).where(eq(assets.id, asset.dbId));
        captionedCount++;
      } catch (err) {
        console.warn(`captionAssetsForProject: ${asset.filename} → ${(err as Error).message}`);
      }
    }
  }

  const concurrency = Math.min(4, candidates.length);
  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  reclassifyByVision(projectId, index).catch(() => {});

  return index;
}

function applyCaption(asset: AssetItem, c: Caption): void {
  asset.caption = c.caption;
  asset.mood = c.mood;
  asset.dominantColors = c.dominantColors;
  asset.suggestedUses = c.suggestedUses;
  asset.subjectType = c.subjectType;
}

async function reclassifyByVision(projectId: string, index: AssetIndex): Promise<void> {
  const promoted: AssetItem[] = [];
  index.images = index.images.filter((a) => {
    if (a.subjectType === "logo") {
      a.category = "logo";
      promoted.push(a);
      return false;
    }
    return true;
  });
  index.logos.push(...promoted);

  const demoted: AssetItem[] = [];
  index.logos = index.logos.filter((a) => {
    if (a.subjectType && a.subjectType !== "logo" && a.subjectType !== "abstract") {
      a.category = "image";
      demoted.push(a);
      return false;
    }
    return true;
  });
  index.images.push(...demoted);

  // Persist category changes (DB only stores "logo" | "image"; "brand" is CLI-only).
  for (const a of [...promoted, ...demoted]) {
    if (a.dbId && (a.category === "logo" || a.category === "image")) {
      await db.update(assets).set({ category: a.category }).where(eq(assets.id, a.dbId));
    }
  }
  void projectId;
}
