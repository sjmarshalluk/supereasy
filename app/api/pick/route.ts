import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import JSZip from "jszip";
import { db } from "@/lib/db/client.ts";
import { projects, concepts as conceptsTable, assets } from "@/lib/db/schema.ts";
import { verifyToken } from "@/lib/tokens.ts";
import { getObjectBuffer, putObject, presignGet } from "@/lib/r2.ts";
import { sendAdminPicked } from "@/lib/email.ts";

const Body = z.object({
  token: z.string(),
  conceptId: z.string().uuid(),
  notes: z.string().max(2000).optional(),
});

export async function POST(req: Request) {
  let parsed: z.infer<typeof Body>;
  try {
    parsed = Body.parse(await req.json());
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }

  const projectId = verifyToken(parsed.token);
  if (!projectId) return NextResponse.json({ error: "invalid token" }, { status: 404 });

  const conceptRows = await db
    .select()
    .from(conceptsTable)
    .where(and(eq(conceptsTable.id, parsed.conceptId), eq(conceptsTable.projectId, projectId)));
  const concept = conceptRows[0];
  if (!concept) return NextResponse.json({ error: "concept not found" }, { status: 404 });

  const updated = await db
    .update(projects)
    .set({
      status: "picked",
      pickedConceptId: parsed.conceptId,
      pickedAt: new Date(),
      pickedNotes: parsed.notes ?? null,
    })
    .where(eq(projects.id, projectId))
    .returning();
  const project = updated[0];
  if (!project) return NextResponse.json({ error: "project missing" }, { status: 404 });

  const bundleKey =
    concept.bundleZipR2Key ?? `${projectId}/bundles/concept-${concept.ordinal}-${concept.kitId}.zip`;

  if (!concept.bundleZipR2Key) {
    const zipBuffer = await buildBundleZip(projectId, {
      htmlKey: concept.htmlR2Key,
      cssKey: concept.cssR2Key,
    });
    await putObject({
      key: bundleKey,
      body: zipBuffer,
      contentType: "application/zip",
      cacheControl: "private, no-cache",
    });
    await db.update(conceptsTable).set({ bundleZipR2Key: bundleKey }).where(eq(conceptsTable.id, concept.id));
  }

  const downloadUrl = await presignGet(bundleKey, 60 * 60 * 24 * 7); // 7 days

  // Fire-and-forget admin notification.
  sendAdminPicked(project, concept.ordinal, concept.kitId, downloadUrl).catch(() => {});

  return NextResponse.json({ ok: true });
}

async function buildBundleZip(
  projectId: string,
  parts: { htmlKey: string; cssKey: string },
): Promise<Buffer> {
  const zip = new JSZip();
  const [html, css] = await Promise.all([
    getObjectBuffer(parts.htmlKey),
    getObjectBuffer(parts.cssKey),
  ]);
  zip.file("index.html", html);
  zip.file("styles.css", css);

  const projectAssets = await db
    .select()
    .from(assets)
    .where(eq(assets.projectId, projectId));

  await Promise.all(
    projectAssets.map(async (a) => {
      try {
        const buf = await getObjectBuffer(a.r2Key);
        zip.file(`assets/${a.filename}`, buf);
      } catch {
        // Skip missing assets.
      }
    }),
  );

  return zip.generateAsync({ type: "nodebuffer" });
}
