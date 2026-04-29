import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { inngest } from "./client.ts";
import { db } from "@/lib/db/client.ts";
import { projects, concepts, pipelineEvents } from "@/lib/db/schema.ts";
import { putObject, getObjectBuffer } from "@/lib/r2.ts";
import { sendProjectReady, sendProjectFailedRefund } from "@/lib/email.ts";
import { refundSession } from "@/lib/stripe.ts";
import { fetchGooglePlace } from "@/lib/engine/fetchGooglePlace.ts";
import { normalizePlace } from "@/lib/engine/normalizeBusinessData.ts";
import { generateBrief } from "@/lib/engine/generateBrief.ts";
import { generateConceptPlans } from "@/lib/engine/generateConceptPlans.ts";
import { generateConceptHTML } from "@/lib/engine/generateConceptHTML.ts";
import { composeStyles } from "@/lib/engine/composeStyles.ts";
import { getStyleKit } from "@/lib/engine/styleKits/index.ts";
import { validateHTML } from "@/lib/engine/validateOutput.ts";
import { buildAssetIndex } from "@/lib/engine/buildAssetIndex.ts";
import { captionAssetsForProject } from "@/lib/engine/captionAssetsForProject.ts";
import type {
  Brief,
  ConceptPlan,
  SourceData,
  StyleKitId,
} from "@/lib/engine/schemas.ts";

async function logEvent(
  projectId: string,
  step: string,
  status: "started" | "completed" | "failed",
  detail?: string,
): Promise<void> {
  try {
    await db.insert(pipelineEvents).values({ projectId, step, status, detail });
  } catch {
    // Logging should never block the pipeline.
  }
}

export const generateConceptsFn = inngest.createFunction(
  { id: "generate-concepts", retries: 2 },
  { event: "project/paid" },
  async ({ event, step }) => {
    const projectId = event.data.projectId as string;

    await step.run("mark-generating", async () => {
      await db
        .update(projects)
        .set({ status: "generating" })
        .where(eq(projects.id, projectId));
    });

    try {
      const project = await step.run("load-project", async () => {
        await logEvent(projectId, "load-project", "started");
        const rows = await db.select().from(projects).where(eq(projects.id, projectId));
        if (rows.length === 0) throw new Error(`project ${projectId} not found`);
        await logEvent(projectId, "load-project", "completed");
        return rows[0];
      });

      const place = await step.run("fetch-place", async () => {
        await logEvent(projectId, "fetch-place", "started");
        const raw = await fetchGooglePlace({
          name: project.businessName,
          location: project.location,
          sections: project.sections as SourceData["client"]["sections"],
          styleKits: project.styleKits as [StyleKitId, StyleKitId, StyleKitId],
        });
        const normalized = normalizePlace(raw);
        await logEvent(projectId, "fetch-place", "completed", normalized.name);
        return normalized;
      });

      let assets = await step.run("build-asset-index", async () => {
        await logEvent(projectId, "build-asset-index", "started");
        const idx = await buildAssetIndex(projectId);
        await logEvent(
          projectId,
          "build-asset-index",
          "completed",
          `${idx.logos.length} logos, ${idx.images.length} images`,
        );
        return idx;
      });

      assets = await step.run("caption-assets", async () => {
        await logEvent(projectId, "caption-assets", "started");
        const updated = await captionAssetsForProject(projectId, assets);
        await logEvent(projectId, "caption-assets", "completed");
        return updated;
      });

      const source: SourceData = {
        client: {
          name: project.businessName,
          location: project.location,
          businessType: project.businessType ?? undefined,
          websiteUrl: project.websiteUrl ?? undefined,
          tone: project.tone ?? undefined,
          notes: project.notes ?? undefined,
          sections: project.sections as SourceData["client"]["sections"],
          styleKits: project.styleKits as [StyleKitId, StyleKitId, StyleKitId],
        },
        place,
        assets,
        fetchedAt: new Date().toISOString(),
      };

      const brief = await step.run("brief", async () => {
        await logEvent(projectId, "brief", "started");
        const b = await generateBrief(source);
        await logEvent(projectId, "brief", "completed");
        return b;
      });

      const plans = await step.run("concept-plans", async () => {
        await logEvent(projectId, "concept-plans", "started");
        const p = await generateConceptPlans(brief, source);
        await logEvent(projectId, "concept-plans", "completed");
        return p;
      });

      await step.run("publish-assets", async () => {
        await logEvent(projectId, "publish-assets", "started");
        await publishAssetsToSharedFolder(projectId, source);
        await logEvent(projectId, "publish-assets", "completed");
      });

      for (let i = 0; i < 3; i++) {
        const ordinal = i + 1;
        const stepId = `render-concept-${ordinal}`;
        await step.run(stepId, async () => {
          await logEvent(projectId, stepId, "started", plans.concepts[i].conceptName);
          await renderAndUploadConcept(projectId, plans.concepts[i], brief, source, ordinal);
          await logEvent(projectId, stepId, "completed");
        });
      }

      await step.run("mark-ready-and-email", async () => {
        await logEvent(projectId, "mark-ready", "started");
        const updated = await db
          .update(projects)
          .set({ status: "ready", readyAt: new Date() })
          .where(eq(projects.id, projectId))
          .returning();
        if (updated[0]) {
          try {
            await sendProjectReady(updated[0]);
          } catch (err) {
            // Don't fail the pipeline because of email — the page link still works.
            await logEvent(
              projectId,
              "send-ready-email",
              "failed",
              (err as Error).message,
            );
          }
        }
        await logEvent(projectId, "mark-ready", "completed");
      });

      return { projectId, status: "ready" };
    } catch (err) {
      await handleTerminalFailure(projectId, err as Error);
      throw err;
    }
  },
);

const LEAK_THRESHOLD = 2;

async function renderAndUploadConcept(
  projectId: string,
  plan: ConceptPlan,
  brief: Brief,
  source: SourceData,
  ordinal: number,
): Promise<void> {
  const kit = getStyleKit(plan.styleKitId);
  const slug = `concept-${ordinal}-${plan.styleKitId}`;

  let innerHTML = await generateConceptHTML(plan, brief, source);
  const css = composeStyles(kit, plan);
  let fullHTML = wrapDocument(innerHTML, brief, plan);
  let warnings = validateHTML(fullHTML);

  // Anti-default leak retry: if more than threshold rule violations slipped through,
  // regenerate once with the explicit violations passed in to the prompt.
  if (warnings.length > LEAK_THRESHOLD) {
    await logEvent(
      projectId,
      `render-concept-${ordinal}-retry`,
      "started",
      `${warnings.length} leaks: ${warnings.map((w) => w.rule).join(", ")}`,
    );
    const violationStrings = warnings.map((w) => `${w.rule}: ${w.match}`);
    innerHTML = await generateConceptHTML(plan, brief, source, violationStrings);
    fullHTML = wrapDocument(innerHTML, brief, plan);
    warnings = validateHTML(fullHTML);
    await logEvent(
      projectId,
      `render-concept-${ordinal}-retry`,
      "completed",
      `${warnings.length} leaks remaining`,
    );
  }

  const htmlKey = `${projectId}/${slug}/index.html`;
  const cssKey = `${projectId}/${slug}/styles.css`;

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

  await db.insert(concepts).values({
    id: randomUUID(),
    projectId,
    ordinal,
    kitId: plan.styleKitId,
    conceptName: plan.conceptName,
    designIntent: plan.designIntent,
    htmlR2Key: htmlKey,
    cssR2Key: cssKey,
    validationWarnings: warnings,
  });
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

async function publishAssetsToSharedFolder(projectId: string, source: SourceData): Promise<void> {
  const items = [...source.assets.logos, ...source.assets.images];
  await Promise.all(
    items.map(async (a) => {
      if (!a.r2Key) return;
      try {
        const buf = await getObjectBuffer(a.r2Key);
        await putObject({
          key: `${projectId}/assets/${a.filename}`,
          body: buf,
          contentType: contentTypeFor(a.filename),
          cacheControl: "public, max-age=31536000, immutable",
        });
      } catch {
        // Skip silently; the concept HTML will simply omit a missing image.
      }
    }),
  );
}

function contentTypeFor(filename: string): string {
  const ext = filename.toLowerCase().split(".").pop() ?? "";
  switch (ext) {
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    case "svg":
      return "image/svg+xml";
    case "gif":
      return "image/gif";
    case "avif":
      return "image/avif";
    default:
      return "application/octet-stream";
  }
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

async function handleTerminalFailure(projectId: string, err: Error): Promise<void> {
  const rows = await db
    .update(projects)
    .set({ status: "failed", failureReason: err.message })
    .where(eq(projects.id, projectId))
    .returning();
  const project = rows[0];
  if (!project) return;

  await logEvent(projectId, "pipeline", "failed", err.message);

  if (project.stripeSessionId) {
    try {
      await refundSession(project.stripeSessionId, err.message);
      await db
        .update(projects)
        .set({ status: "refunded" })
        .where(eq(projects.id, projectId));
    } catch (e) {
      await logEvent(projectId, "refund", "failed", (e as Error).message);
    }
  }

  try {
    await sendProjectFailedRefund(project);
  } catch {
    // Email failures are not fatal.
  }
}
