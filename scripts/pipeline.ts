import { promises as fs } from "node:fs";
import path from "node:path";
import { ClientInput, type Brief, type ConceptPlan, type SourceData } from "../lib/engine/schemas.ts";
import { fetchGooglePlace } from "../lib/engine/fetchGooglePlace.ts";
import { scanAssets } from "./scanAssets.ts";
import { captionAssets } from "../lib/engine/captionAssets.ts";
import { normalizePlace } from "../lib/engine/normalizeBusinessData.ts";
import { generateBrief } from "../lib/engine/generateBrief.ts";
import { generateConceptPlans } from "../lib/engine/generateConceptPlans.ts";
import { generateConceptHTML } from "../lib/engine/generateConceptHTML.ts";
import { composeStyles } from "../lib/engine/composeStyles.ts";
import { getStyleKit } from "../lib/engine/styleKits/index.ts";
import { validateHTML, reportWarnings } from "../lib/engine/validateOutput.ts";

export interface PipelineOptions {
  clientId: string;
  rootDir: string;
  skipPlaces?: boolean;
  skipVision?: boolean;
}

export async function runPipeline(opts: PipelineOptions): Promise<void> {
  const { clientId, rootDir } = opts;
  const clientDir = path.join(rootDir, "clients", clientId);
  const outputDir = path.join(rootDir, "output", clientId);

  log("→ Loading client config");
  const client = await loadClientInput(clientDir);

  log("→ Scanning local assets");
  let assets = await scanAssets(clientDir);
  log(`    logos: ${assets.logos.length} · images: ${assets.images.length} · brand: ${assets.brand.length}`);

  if (!opts.skipVision && assets.images.length + assets.logos.length > 0) {
    log("→ Captioning assets (vision pass)");
    assets = await captionAssets(assets, clientDir);
  }

  log("→ Fetching Google Places data");
  const rawPlace = opts.skipPlaces ? { reviews: [], openingHours: [], types: [] } : await fetchGooglePlace(client);
  const place = normalizePlace(rawPlace);
  log(`    place: ${place.name ?? "(none)"} · ${place.rating ?? "no rating"} · ${place.reviews.length} reviews kept`);

  const source: SourceData = {
    client,
    place,
    assets,
    fetchedAt: new Date().toISOString(),
  };

  await fs.mkdir(outputDir, { recursive: true });
  await writeJSON(path.join(outputDir, "source-data.json"), source);

  // One shared assets folder for all concepts.
  const sharedAssetsDir = path.join(outputDir, "assets");
  await fs.mkdir(sharedAssetsDir, { recursive: true });
  await copyAssets(clientDir, sharedAssetsDir, assets);

  log("→ Generating brief");
  const brief = await generateBrief(source);
  await writeJSON(path.join(outputDir, "brief.json"), brief);
  log(`    positioning: "${brief.positioning}"`);

  log("→ Generating concept plans (3)");
  const { concepts } = await generateConceptPlans(brief, source);
  await writeJSON(path.join(outputDir, "concepts.json"), { concepts });
  for (const c of concepts) log(`    · ${c.conceptName} (${c.styleKitId})`);

  log("→ Rendering HTML for each concept");
  for (let i = 0; i < concepts.length; i++) {
    const concept = concepts[i];
    const slug = `concept-${i + 1}-${concept.styleKitId}`;
    const conceptDir = path.join(outputDir, slug);
    await fs.mkdir(conceptDir, { recursive: true });

    log(`  → ${slug}`);
    const innerHTML = await generateConceptHTML(concept, brief, source);
    const css = composeStyles(getStyleKit(concept.styleKitId), concept);
    const fullHTML = wrapDocument(innerHTML, brief, concept);

    await fs.writeFile(path.join(conceptDir, "index.html"), fullHTML);
    await fs.writeFile(path.join(conceptDir, "styles.css"), css);

    const warnings = validateHTML(fullHTML);
    reportWarnings(slug, warnings);
  }

  log("\n✓ Done.");
  log(`  Output: ${path.relative(rootDir, outputDir)}`);
  log(`  Open: open ${path.relative(rootDir, path.join(outputDir, `concept-1-${concepts[0].styleKitId}`, "index.html"))}`);
}

async function loadClientInput(clientDir: string) {
  const inputPath = path.join(clientDir, "input.json");
  let raw: string;
  try {
    raw = await fs.readFile(inputPath, "utf8");
  } catch {
    throw new Error(`Could not find ${inputPath}. Create the client folder and add input.json.`);
  }
  const parsed = JSON.parse(raw);
  return ClientInput.parse(parsed);
}

async function writeJSON(filePath: string, data: unknown): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

async function copyAssets(
  clientDir: string,
  destDir: string,
  assets: Awaited<ReturnType<typeof scanAssets>>,
): Promise<void> {
  const all = [...assets.logos, ...assets.images];
  for (const item of all) {
    const src = path.join(clientDir, item.relativePath);
    const dst = path.join(destDir, item.filename);
    try {
      await fs.copyFile(src, dst);
    } catch {
      // Skip silently if the file moved or the path is stale.
    }
  }
}

function wrapDocument(innerBody: string, brief: Brief, concept: ConceptPlan): string {
  const title = `${concept.conceptName} · ${brief.businessSummary.split(/[.,]/)[0]}`.trim();
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(brief.positioning)}">
<link rel="stylesheet" href="styles.css">
</head>
<body>
${innerBody}
</body>
</html>
`;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function log(msg: string): void {
  console.log(msg);
}
