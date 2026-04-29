import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client.ts";
import { projects, concepts as conceptsTable } from "@/lib/db/schema.ts";
import { verifyToken } from "@/lib/tokens.ts";
import { presignGet } from "@/lib/r2.ts";
import { PickedNotesForm } from "@/components/PickedNotesForm.tsx";

interface Props {
  params: Promise<{ token: string }>;
}

export default async function PickedPage({ params }: Props) {
  const { token } = await params;
  const projectId = verifyToken(token);
  if (!projectId) return notFound();

  const rows = await db.select().from(projects).where(eq(projects.id, projectId));
  const project = rows[0];
  if (!project) return notFound();

  if (project.status !== "picked") redirect(`/p/${token}`);
  if (!project.pickedConceptId) redirect(`/p/${token}/concepts`);

  const conceptRows = await db
    .select()
    .from(conceptsTable)
    .where(eq(conceptsTable.id, project.pickedConceptId));
  const concept = conceptRows[0];
  if (!concept) return notFound();

  const downloadUrl = concept.bundleZipR2Key
    ? await presignGet(concept.bundleZipR2Key, 60 * 60 * 24)
    : null;

  return (
    <main className="picked-page">
      <p className="eyebrow">{project.businessName}</p>
      <h1>
        Got it. We'll be in touch within
        <br />
        <span className="accent">one business day.</span>
      </h1>
      <p className="muted lede">
        You picked <strong>{concept.conceptName}</strong>. Our team will email{" "}
        <strong>{project.email}</strong> shortly to coordinate the domain and get it live.
      </p>

      {downloadUrl ? (
        <p className="picked-download">
          <a href={downloadUrl} className="primary" download>
            Download the bundle (ZIP)
          </a>
          <small className="muted small">
            Static HTML + CSS + assets. You can host this anywhere — we'll handle the domain.
          </small>
        </p>
      ) : null}

      <PickedNotesForm token={token} initialNotes={project.pickedNotes ?? ""} />
    </main>
  );
}
