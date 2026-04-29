import { redirect, notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client.ts";
import { projects } from "@/lib/db/schema.ts";
import { verifyToken } from "@/lib/tokens.ts";
import { StatusPoller } from "@/components/StatusPoller.tsx";

interface Props {
  params: Promise<{ token: string }>;
}

export default async function StatusPage({ params }: Props) {
  const { token } = await params;
  const projectId = verifyToken(token);
  if (!projectId) return notFound();

  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId));
  const project = rows[0];
  if (!project) return notFound();

  if (project.status === "ready") redirect(`/p/${token}/concepts`);
  if (project.status === "picked") redirect(`/p/${token}/picked`);

  return (
    <main className="status-page">
      <p className="eyebrow">{project.businessName}</p>
      <h1>
        We're building your three concepts.
        <br />
        <span className="muted">This usually takes about three minutes.</span>
      </h1>
      <StatusPoller token={token} initialStatus={project.status} />
      <p className="status-note">
        Feel free to close this page — we'll email <strong>{project.email}</strong> when your
        concepts are ready.
      </p>
    </main>
  );
}
