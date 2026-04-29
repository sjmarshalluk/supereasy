import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe.ts";
import { db } from "@/lib/db/client.ts";
import { projects } from "@/lib/db/schema.ts";
import { inngest } from "@/inngest/client.ts";
import { sendAdminNewProject } from "@/lib/email.ts";

export const runtime = "nodejs";
// Stripe needs the raw body for signature verification.
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !secret) {
    return NextResponse.json({ error: "missing signature" }, { status: 400 });
  }

  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(raw, sig, secret);
  } catch (err) {
    return NextResponse.json(
      { error: "signature verification failed", detail: (err as Error).message },
      { status: 400 },
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const projectId = session.client_reference_id ?? session.metadata?.projectId;
    if (!projectId) {
      return NextResponse.json({ received: true, note: "no project ref" });
    }

    const result = await db
      .update(projects)
      .set({
        status: "paid",
        paidAt: new Date(),
        stripePaymentIntentId:
          typeof session.payment_intent === "string" ? session.payment_intent : undefined,
      })
      .where(eq(projects.id, projectId))
      .returning();

    const project = result[0];
    if (!project) {
      return NextResponse.json({ received: true, note: "project not found" });
    }

    await inngest.send({
      name: "project/paid",
      data: { projectId },
    });

    sendAdminNewProject(project).catch(() => {});
  }

  return NextResponse.json({ received: true });
}
