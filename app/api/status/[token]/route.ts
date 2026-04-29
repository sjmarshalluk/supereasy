import { NextResponse } from "next/server";
import { eq, desc } from "drizzle-orm";
import { db } from "@/lib/db/client.ts";
import { projects, pipelineEvents } from "@/lib/db/schema.ts";
import { verifyToken } from "@/lib/tokens.ts";

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const projectId = verifyToken(token);
  if (!projectId) return NextResponse.json({ error: "invalid token" }, { status: 404 });

  const rows = await db
    .select({ status: projects.status, businessName: projects.businessName })
    .from(projects)
    .where(eq(projects.id, projectId));
  const project = rows[0];
  if (!project) return NextResponse.json({ error: "not found" }, { status: 404 });

  const events = await db
    .select({ step: pipelineEvents.step, status: pipelineEvents.status, detail: pipelineEvents.detail, createdAt: pipelineEvents.createdAt })
    .from(pipelineEvents)
    .where(eq(pipelineEvents.projectId, projectId))
    .orderBy(desc(pipelineEvents.createdAt))
    .limit(40);

  return NextResponse.json({
    status: project.status,
    businessName: project.businessName,
    events: events.reverse(),
  });
}
