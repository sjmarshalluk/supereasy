import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { eq, and, gte, sql } from "drizzle-orm";
import { db } from "@/lib/db/client.ts";
import { projects, assets } from "@/lib/db/schema.ts";
import { signToken } from "@/lib/tokens.ts";
import { presignPut } from "@/lib/r2.ts";
import { createCheckoutSession } from "@/lib/stripe.ts";
import { SectionType, StyleKitId } from "@/lib/engine/schemas.ts";

const ALLOWED_CONTENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
  "image/gif",
  "image/avif",
]);
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_ASSETS = 12;

const Body = z.object({
  businessName: z.string().min(1).max(120),
  location: z.string().min(1).max(160),
  businessType: z.string().max(120).optional(),
  websiteUrl: z.string().url().max(500).optional(),
  tone: z.string().max(160).optional(),
  email: z.string().email().max(200),
  notes: z.string().max(2000).optional(),
  sections: z.array(SectionType).min(1),
  styleKits: z.array(StyleKitId).length(3),
  assets: z
    .array(
      z.object({
        filename: z.string().min(1).max(200),
        contentType: z.string().min(1).max(80),
        size: z.number().int().positive().max(MAX_FILE_BYTES),
      }),
    )
    .max(MAX_ASSETS)
    .default([]),
});

function categoryFor(filename: string, contentType: string): "logo" | "image" {
  if (contentType === "image/svg+xml") return "logo";
  return /\b(logo|wordmark|brandmark|monogram|crest|mark)\b/i.test(filename) ? "logo" : "image";
}

function safeExt(filename: string, contentType: string): string {
  const m = filename.match(/\.([a-zA-Z0-9]{2,5})$/);
  if (m) return m[1].toLowerCase();
  if (contentType.startsWith("image/")) return contentType.split("/")[1];
  return "bin";
}

export async function POST(req: Request) {
  let parsed: z.infer<typeof Body>;
  try {
    const json = await req.json();
    parsed = Body.parse(json);
  } catch (err) {
    return NextResponse.json(
      { error: "Invalid form payload", detail: (err as Error).message },
      { status: 400 },
    );
  }

  for (const a of parsed.assets) {
    if (!ALLOWED_CONTENT_TYPES.has(a.contentType)) {
      return NextResponse.json(
        { error: `Unsupported file type: ${a.contentType}` },
        { status: 400 },
      );
    }
  }

  const ip = extractIp(req);
  const limited = await checkRateLimit(parsed.email, ip);
  if (limited) {
    return NextResponse.json({ error: limited }, { status: 429 });
  }

  const projectId = randomUUID();
  const token = signToken(projectId);

  const assetRows = parsed.assets.map((a) => {
    const ext = safeExt(a.filename, a.contentType);
    const r2Key = `${projectId}/uploads/${randomUUID()}.${ext}`;
    return {
      id: randomUUID(),
      projectId,
      filename: a.filename,
      r2Key,
      contentType: a.contentType,
      size: a.size,
      category: categoryFor(a.filename, a.contentType),
    };
  });

  const appUrl = process.env.APP_URL ?? new URL(req.url).origin;

  await db.transaction(async (tx) => {
    await tx.insert(projects).values({
      id: projectId,
      token,
      email: parsed.email,
      businessName: parsed.businessName,
      location: parsed.location,
      businessType: parsed.businessType,
      websiteUrl: parsed.websiteUrl,
      tone: parsed.tone,
      notes: parsed.notes,
      sections: parsed.sections,
      styleKits: parsed.styleKits,
      status: "pending_payment",
      ipAddress: ip,
    });
    if (assetRows.length > 0) {
      await tx.insert(assets).values(assetRows);
    }
  });

  const uploadUrls = await Promise.all(
    assetRows.map(async (a) => ({
      filename: a.filename,
      r2Key: a.r2Key,
      uploadUrl: await presignPut({
        key: a.r2Key,
        contentType: a.contentType,
        contentLength: a.size,
        expiresIn: 900,
      }),
    })),
  );

  const checkout = await createCheckoutSession({
    projectId,
    token,
    email: parsed.email,
    appUrl,
  });

  await db
    .update(projects)
    .set({ stripeSessionId: checkout.sessionId })
    .where(eq(projects.id, projectId));

  return NextResponse.json({
    projectId,
    token,
    uploadUrls,
    checkoutUrl: checkout.url,
  });
}

function extractIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const xri = req.headers.get("x-real-ip");
  if (xri) return xri.trim();
  return "unknown";
}

async function checkRateLimit(email: string, ip: string): Promise<string | null> {
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const emailCount = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(projects)
    .where(and(eq(projects.email, email), gte(projects.createdAt, dayAgo)));
  if ((emailCount[0]?.count ?? 0) >= 3) {
    return "You've started 3 projects in the last day from this email. Please wait or contact support.";
  }

  if (ip !== "unknown") {
    const ipCount = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(projects)
      .where(and(eq(projects.ipAddress, ip), gte(projects.createdAt, dayAgo)));
    if ((ipCount[0]?.count ?? 0) >= 10) {
      return "Too many projects started from this IP in the last day.";
    }
  }
  return null;
}
