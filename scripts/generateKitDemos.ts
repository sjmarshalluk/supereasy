import "./loadEnv.ts";
import { generateConceptPlans } from "../lib/engine/generateConceptPlans.ts";
import { generateConceptHTML } from "../lib/engine/generateConceptHTML.ts";
import { composeStyles } from "../lib/engine/composeStyles.ts";
import { getStyleKit } from "../lib/engine/styleKits/index.ts";
import { putObject } from "../lib/r2.ts";
import { DEMOS } from "./kitDemos/briefs.ts";
import type { Brief, ConceptPlan } from "../lib/engine/schemas.ts";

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

async function generateOne(spec: typeof DEMOS[number]): Promise<void> {
  const { kit, brief, source } = spec;
  console.log(`\n→ ${kit}: ${source.client.name}`);

  console.log(`  · planning concept`);
  const plan = await generateConceptPlans(brief, source);
  console.log(`    "${plan.conceptName}"`);

  console.log(`  · rendering HTML`);
  const innerHTML = await generateConceptHTML(plan, brief, source);
  const css = composeStyles(getStyleKit(kit), plan);
  const fullHTML = wrapDocument(innerHTML, brief, plan);

  const htmlKey = `demos/${kit}/index.html`;
  const cssKey = `demos/${kit}/styles.css`;

  console.log(`  · uploading to R2: ${htmlKey}`);
  await Promise.all([
    putObject({
      key: htmlKey,
      body: fullHTML,
      contentType: "text/html; charset=utf-8",
      cacheControl: "no-cache",
    }),
    putObject({
      key: cssKey,
      body: css,
      contentType: "text/css; charset=utf-8",
      cacheControl: "no-cache",
    }),
  ]);

  const publicBase = process.env.R2_PUBLIC_BASE_URL?.replace(/\/$/, "") ?? "";
  console.log(`  ✓ ${publicBase}/${htmlKey}`);
}

async function main(): Promise<void> {
  const onlyKit = process.argv[2];
  const work = onlyKit ? DEMOS.filter((d) => d.kit === onlyKit) : DEMOS;
  if (onlyKit && work.length === 0) {
    console.error(`No demo found for kit "${onlyKit}". Valid kits: ${DEMOS.map((d) => d.kit).join(", ")}`);
    process.exit(1);
  }

  console.log(`Generating ${work.length} demo${work.length === 1 ? "" : "s"}...`);

  for (const spec of work) {
    try {
      await generateOne(spec);
    } catch (err) {
      console.error(`  ✕ ${spec.kit} failed:`, (err as Error).message);
    }
  }

  console.log(`\nDone.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
