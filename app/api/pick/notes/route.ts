import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db/client.ts";
import { projects } from "@/lib/db/schema.ts";
import { verifyToken } from "@/lib/tokens.ts";

const Body = z.object({
  token: z.string(),
  notes: z.string().max(2000),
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

  await db
    .update(projects)
    .set({ pickedNotes: parsed.notes })
    .where(eq(projects.id, projectId));

  return NextResponse.json({ ok: true });
}
