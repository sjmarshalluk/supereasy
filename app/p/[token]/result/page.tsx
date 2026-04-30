import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client.ts";
import { projects, concepts as conceptsTable } from "@/lib/db/schema.ts";
import { verifyToken } from "@/lib/tokens.ts";
import { presignGet, publicUrl } from "@/lib/r2.ts";
import { PickedNotesForm } from "@/components/PickedNotesForm.tsx";

interface Props {
  params: Promise<{ token: string }>;
}

export default async function ResultPage({ params }: Props) {
  const { token } = await params;
  const projectId = verifyToken(token);
  if (!projectId) return notFound();

  const rows = await db.select().from(projects).where(eq(projects.id, projectId));
  const project = rows[0];
  if (!project) return notFound();

  if (project.status === "failed" || project.status === "refunded") {
    return (
      <main className="result-page">
        <p className="result-page__eyebrow">{project.businessName}</p>
        <h1 className="result-page__heading">Something went wrong.</h1>
        <p className="result-page__lede">
          We couldn't generate your website. We've issued a full refund — it should land on your
          card within a few business days. If you'd like to try again, head back to{" "}
          <a href="/start">the form</a>. Sorry about that.
        </p>
      </main>
    );
  }

  if (project.status !== "picked" && project.status !== "ready") {
    redirect(`/p/${token}`);
  }

  const conceptRows = await db
    .select()
    .from(conceptsTable)
    .where(eq(conceptsTable.projectId, projectId));
  const concept = conceptRows[0];
  if (!concept) return notFound();

  const previewUrl = publicUrl(concept.htmlR2Key);
  const downloadUrl = concept.bundleZipR2Key
    ? await presignGet(concept.bundleZipR2Key, 60 * 60 * 24)
    : null;

  return (
    <main className="result-page">
      <p className="result-page__eyebrow">{project.businessName}</p>
      <h1 className="result-page__heading">
        Your website is <span className="italic">ready.</span>
      </h1>
      <p className="result-page__lede">
        Here's <strong>{concept.conceptName}</strong> — your custom one-page website. Open the full
        preview to see it at full size, then we'll get it live on your domain.
      </p>

      <div className="result-page__cta-row">
        <a
          href={previewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
        >
          Open full preview →
        </a>
        {downloadUrl ? (
          <a href={downloadUrl} className="btn-secondary" download>
            Download bundle (ZIP)
          </a>
        ) : null}
      </div>

      <div className="result-page__preview-frame">
        <iframe
          src={previewUrl}
          title={`${concept.conceptName} preview`}
          sandbox="allow-same-origin"
          loading="lazy"
        />
        <div className="result-page__preview-overlay">
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            Open full preview →
          </a>
        </div>
      </div>

      <PickedNotesForm token={token} initialNotes={project.pickedNotes ?? ""} />

      <p className="result-page__footer">
        We'll email <strong>{project.email}</strong> within one business day to coordinate the
        domain and get this live.
      </p>
    </main>
  );
}
