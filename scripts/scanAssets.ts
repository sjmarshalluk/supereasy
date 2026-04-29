import { promises as fs } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import type { AssetIndex, AssetItem } from "../lib/engine/schemas.ts";

const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".svg", ".gif"]);
const VECTOR_EXTS = new Set([".svg"]);

/**
 * Scan a client folder for assets. Conventions:
 *   clients/<id>/assets/      — single pool: logos + photos together (preferred)
 *   clients/<id>/notes.md     — optional brand notes
 *
 * Logos are auto-detected by file extension (.svg) or filename keyword
 * (logo, mark, brandmark, wordmark). Everything else is treated as a photo.
 *
 * Backwards compat: if clients/<id>/logo|images|brand exist, those are scanned too
 * and merged into the index.
 */
export async function scanAssets(clientDir: string): Promise<AssetIndex> {
  const pooled = await scanPool(path.join(clientDir, "assets"));
  const legacyLogos = await scanLegacy(path.join(clientDir, "logo"), "logo");
  const legacyImages = await scanLegacy(path.join(clientDir, "images"), "image");
  const legacyBrand = await scanLegacy(path.join(clientDir, "brand"), "brand");

  const logos = [...pooled.filter((a) => a.category === "logo"), ...legacyLogos];
  const images = [...pooled.filter((a) => a.category === "image"), ...legacyImages];
  const brand = legacyBrand;

  const brandNotes = await readNotes(path.join(clientDir, "notes.md"));
  return { logos, images, brand, brandNotes };
}

async function scanPool(dir: string): Promise<AssetItem[]> {
  const entries = await safeReaddir(dir);
  const items: AssetItem[] = [];
  for (const entry of entries) {
    if (entry.startsWith(".")) continue;
    const ext = path.extname(entry).toLowerCase();
    if (!IMAGE_EXTS.has(ext)) continue;
    const filePath = path.join(dir, entry);
    const isLogo = looksLikeLogo(entry, ext);
    const item: AssetItem = {
      filename: entry,
      relativePath: path.join("assets", entry),
      category: isLogo ? "logo" : "image",
      format: ext.replace(".", ""),
      likelyUse: isLogo ? "brandmark" : inferLikelyUse(entry),
    };
    if (!VECTOR_EXTS.has(ext)) {
      const meta = await safeMetadata(filePath);
      if (meta) {
        item.width = meta.width;
        item.height = meta.height;
        item.orientation = orient(meta.width, meta.height);
      }
    }
    items.push(item);
  }
  return items;
}

async function scanLegacy(dir: string, category: AssetItem["category"]): Promise<AssetItem[]> {
  const entries = await safeReaddir(dir);
  const items: AssetItem[] = [];
  for (const entry of entries) {
    if (entry.startsWith(".")) continue;
    const ext = path.extname(entry).toLowerCase();
    if (!IMAGE_EXTS.has(ext)) continue;
    const filePath = path.join(dir, entry);
    const item: AssetItem = {
      filename: entry,
      relativePath: path.relative(path.dirname(dir), filePath),
      category,
      format: ext.replace(".", ""),
      likelyUse: category === "logo" ? "brandmark" : category === "brand" ? "reference" : inferLikelyUse(entry),
    };
    if (!VECTOR_EXTS.has(ext)) {
      const meta = await safeMetadata(filePath);
      if (meta) {
        item.width = meta.width;
        item.height = meta.height;
        item.orientation = orient(meta.width, meta.height);
      }
    }
    items.push(item);
  }
  return items;
}

function looksLikeLogo(filename: string, ext: string): boolean {
  if (ext === ".svg") return true;
  const stem = filename.toLowerCase();
  return /\b(logo|wordmark|brandmark|monogram|crest|mark)\b/.test(stem);
}

async function safeReaddir(dir: string): Promise<string[]> {
  try {
    return await fs.readdir(dir);
  } catch {
    return [];
  }
}

async function safeMetadata(filePath: string): Promise<{ width?: number; height?: number } | null> {
  try {
    const meta = await sharp(filePath).metadata();
    return { width: meta.width, height: meta.height };
  } catch {
    return null;
  }
}

function orient(width?: number, height?: number): AssetItem["orientation"] {
  if (!width || !height) return undefined;
  if (width > height * 1.1) return "landscape";
  if (height > width * 1.1) return "portrait";
  return "square";
}

function inferLikelyUse(filename: string): string {
  const stem = filename.toLowerCase().replace(/\.[a-z0-9]+$/, "");
  if (/(hero|cover|banner|main|landing)/.test(stem)) return "hero";
  if (/(taproom|interior|inside|room|space)/.test(stem)) return "interior";
  if (/(team|crew|staff|portrait|founder|owner|chef)/.test(stem)) return "portrait";
  if (/(menu|product|item|drink|food|plate|dish)/.test(stem)) return "product";
  if (/(map|location|exterior|outside|building|street)/.test(stem)) return "location";
  if (/(detail|texture|closeup|process)/.test(stem)) return "detail";
  return "gallery";
}

async function readNotes(filePath: string): Promise<string | undefined> {
  try {
    const text = await fs.readFile(filePath, "utf8");
    return text.trim() || undefined;
  } catch {
    return undefined;
  }
}
