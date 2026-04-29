import { eq } from "drizzle-orm";
import sharp from "sharp";
import { db } from "@/lib/db/client.ts";
import { assets } from "@/lib/db/schema.ts";
import { getObjectBuffer } from "@/lib/r2.ts";
import type { AssetIndex, AssetItem } from "./schemas.ts";

/**
 * Build an AssetIndex from the database. Captions are populated if they were
 * already saved to assets.caption; otherwise the row is returned without a
 * caption and the caller can run captionAssetsForProject() to fill them.
 *
 * Image dimensions are populated lazily by downloading from R2 + sharp.metadata
 * for any row missing width/height. SVGs skip the metadata pass.
 */
export async function buildAssetIndex(projectId: string): Promise<AssetIndex> {
  const rows = await db.select().from(assets).where(eq(assets.projectId, projectId));

  const items: AssetItem[] = await Promise.all(
    rows.map(async (row) => {
      const item: AssetItem = {
        filename: row.filename,
        relativePath: row.r2Key,
        r2Key: row.r2Key,
        dbId: row.id,
        category: row.category as "logo" | "image",
        format: row.contentType.split("/")[1],
      };

      if (row.width && row.height) {
        item.width = row.width;
        item.height = row.height;
        item.orientation = orient(row.width, row.height);
      } else if (row.contentType !== "image/svg+xml") {
        try {
          const buf = await getObjectBuffer(row.r2Key);
          const meta = await sharp(buf).metadata();
          if (meta.width && meta.height) {
            item.width = meta.width;
            item.height = meta.height;
            item.orientation = orient(meta.width, meta.height);
            await db
              .update(assets)
              .set({
                width: meta.width,
                height: meta.height,
                orientation: item.orientation,
              })
              .where(eq(assets.id, row.id));
          }
        } catch {
          // Image unreachable (still uploading?). Caller can retry.
        }
      }

      const caption = row.caption as Record<string, unknown> | null;
      if (caption) {
        if (typeof caption.caption === "string") item.caption = caption.caption;
        if (typeof caption.mood === "string") item.mood = caption.mood;
        if (Array.isArray(caption.dominantColors)) {
          item.dominantColors = caption.dominantColors as string[];
        }
        if (Array.isArray(caption.suggestedUses)) {
          item.suggestedUses = caption.suggestedUses as string[];
        }
        if (typeof caption.subjectType === "string") item.subjectType = caption.subjectType;
      }

      return item;
    }),
  );

  return {
    logos: items.filter((a) => a.category === "logo"),
    images: items.filter((a) => a.category === "image"),
    brand: [],
  };
}

function orient(w: number, h: number): "landscape" | "portrait" | "square" {
  if (w > h * 1.1) return "landscape";
  if (h > w * 1.1) return "portrait";
  return "square";
}
