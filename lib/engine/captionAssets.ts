import { promises as fs } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { z } from "zod";
import type Anthropic from "@anthropic-ai/sdk";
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

interface CacheEntry extends Caption {
  size: number;
  mtimeMs: number;
}
type CacheFile = Record<string, CacheEntry>;

const VISION_SYSTEM = `You analyze a single photograph for a small-business website designer. Look at the image carefully and return a tight, concrete description that helps the designer decide where the image fits and what tone it sets. No marketing language. No invented context.`;

const CAPTION_PROMPT = `Look at this image (filename: {filename}). Return a JSON object with this exact shape — no prose, no code fences:

{
  "caption": "1-2 sentences. What is literally in the image. Concrete subjects, setting, time-of-day, framing. Avoid adjectives like 'beautiful' or 'stunning'.",
  "mood": "3-6 short adjectives separated by commas. Atmospheric tone (e.g., 'warm, low-light, intimate' or 'crisp, daylit, geometric').",
  "dominantColors": ["#hex", "#hex", "#hex"],
  "suggestedUses": ["one or more of: hero, about, gallery, services, menu, contact, map, cta, portrait-detail, texture-detail"],
  "subjectType": "one of: interior, exterior, product, food, drink, people, landscape, detail, logo, abstract, other"
}

Be specific. If the photo shows people, say so. If it's a product close-up, say so. The designer will use this to match images to page sections, so accuracy matters more than embellishment.`;

/**
 * Run a Claude vision pass over each photographic asset (skips SVG / logo files
 * since those don't benefit). Caches results to .assets-cache.json keyed by
 * (size, mtime) so re-runs don't re-charge.
 *
 * Mutates and returns the index with caption fields populated.
 */
export async function captionAssets(
  index: AssetIndex,
  clientDir: string,
): Promise<AssetIndex> {
  const cachePath = path.join(clientDir, ".assets-cache.json");
  const cache = await loadCache(cachePath);

  const candidates: AssetItem[] = [...index.logos, ...index.images, ...index.brand].filter(
    (a) => a.format !== "svg" && a.format !== undefined,
  );

  if (candidates.length === 0) {
    return index;
  }

  let cacheHits = 0;
  const queue = [...candidates];

  async function worker() {
    while (queue.length > 0) {
      const asset = queue.shift();
      if (!asset) return;
      const sourcePath = path.join(clientDir, asset.relativePath);
      const stat = await safeStat(sourcePath);
      if (!stat) continue;

      const cacheKey = asset.relativePath;
      const cached = cache[cacheKey];
      if (cached && cached.size === stat.size && cached.mtimeMs === stat.mtimeMs) {
        applyCaption(asset, cached);
        cacheHits++;
        continue;
      }

      const caption = await captionOne(sourcePath, asset.filename);
      if (!caption) continue;
      applyCaption(asset, caption);
      cache[cacheKey] = { ...caption, size: stat.size, mtimeMs: stat.mtimeMs };
    }
  }

  const concurrency = Math.min(4, candidates.length);
  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  await saveCache(cachePath, cache);

  console.log(`    captioned: ${candidates.length} (${cacheHits} from cache)`);

  // If a logo was detected via vision (subjectType === "logo") but classified as image,
  // promote it. Conversely, demote images mistakenly tagged as logo by filename rules.
  reclassifyByVision(index);

  return index;
}

async function captionOne(sourcePath: string, filename: string): Promise<Caption | null> {
  let resized: Buffer;
  try {
    resized = await sharp(sourcePath)
      .resize({ width: 1024, height: 1024, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();
  } catch (err) {
    console.warn(`    ⚠ could not read ${filename}: ${(err as Error).message}`);
    return null;
  }

  const base64 = resized.toString("base64");
  try {
    const result = await callJson({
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
              source: {
                type: "base64",
                media_type: "image/jpeg",
                data: base64,
              },
            } as Anthropic.ImageBlockParam,
            {
              type: "text",
              text: CAPTION_PROMPT.replace("{filename}", filename),
            },
          ],
        },
      ],
    });
    return result;
  } catch (err) {
    console.warn(`    ⚠ caption failed for ${filename}: ${(err as Error).message}`);
    return null;
  }
}

function applyCaption(asset: AssetItem, c: Caption): void {
  asset.caption = c.caption;
  asset.mood = c.mood;
  asset.dominantColors = c.dominantColors;
  asset.suggestedUses = c.suggestedUses;
  asset.subjectType = c.subjectType;
}

function reclassifyByVision(index: AssetIndex): void {
  // Move images flagged subjectType "logo" by vision out of images → logos.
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

  // Demote logos that vision says are clearly photos (subjectType in {interior, exterior, food...}).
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
}

async function loadCache(filePath: string): Promise<CacheFile> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as CacheFile;
  } catch {
    return {};
  }
}

async function saveCache(filePath: string, cache: CacheFile): Promise<void> {
  await fs.writeFile(filePath, JSON.stringify(cache, null, 2));
}

async function safeStat(filePath: string): Promise<{ size: number; mtimeMs: number } | null> {
  try {
    const s = await fs.stat(filePath);
    return { size: s.size, mtimeMs: s.mtimeMs };
  } catch {
    return null;
  }
}

