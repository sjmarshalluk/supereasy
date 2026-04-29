import { redirect, notFound } from "next/navigation";
import { eq, asc } from "drizzle-orm";
import { db } from "@/lib/db/client.ts";
import { projects, concepts as conceptsTable } from "@/lib/db/schema.ts";
import { verifyToken } from "@/lib/tokens.ts";
import { publicUrl } from "@/lib/r2.ts";
import { ConceptsPreview } from "@/components/ConceptsPreview.tsx";

interface Props {
  params: Promise<{ token: string }>;
}

export default async function ConceptsPage({ params }: Props) {
  const { token } = await params;
  const projectId = verifyToken(token);
  if (!projectId) return notFound();

  const projectRows = await db.select().from(projects).where(eq(projects.id, projectId));
  const project = projectRows[0];
  if (!project) return notFound();

  if (project.status === "picked") redirect(`/p/${token}/picked`);
  if (project.status !== "ready") redirect(`/p/${token}`);

  const conceptRows = await db
    .select()
    .from(conceptsTable)
    .where(eq(conceptsTable.projectId, projectId))
    .orderBy(asc(conceptsTable.ordinal));

  const concepts = conceptRows.map((c) => ({
    id: c.id,
    ordinal: c.ordinal,
    kitId: c.kitId,
    conceptName: c.conceptName,
    designIntent: c.designIntent ?? "",
    previewUrl: publicUrl(c.htmlR2Key),
  }));

  return (
    <main className="concepts-page">
      <header className="concepts-header">
        <p className="eyebrow">{project.businessName}</p>
        <h1>Three directions. Pick one.</h1>
        <p className="muted">
          Each concept uses the same content but a structurally different layout. Click into one to
          see it full-screen, or pick the one that feels right and we'll get it deployed.
        </p>
      </header>
      <ConceptsPreview token={token} concepts={concepts} />
    </main>
  );
}
