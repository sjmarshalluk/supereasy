import Stripe from "stripe";

let _stripe: Stripe | null = null;
export function getStripe(): Stripe {
  if (_stripe) return _stripe;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set.");
  _stripe = new Stripe(key, { apiVersion: "2025-02-24.acacia" as Stripe.LatestApiVersion });
  return _stripe;
}

interface CreateCheckoutArgs {
  projectId: string;
  token: string;
  email: string;
  appUrl: string;
}

export async function createCheckoutSession({
  projectId,
  token,
  email,
  appUrl,
}: CreateCheckoutArgs): Promise<{ url: string; sessionId: string }> {
  const priceId = process.env.STRIPE_PRICE_ID;
  if (!priceId) throw new Error("STRIPE_PRICE_ID is not set.");

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    customer_email: email,
    client_reference_id: projectId,
    metadata: { projectId, token },
    success_url: `${appUrl}/p/${token}?paid=1`,
    cancel_url: `${appUrl}/start?canceled=1`,
    allow_promotion_codes: true,
  });

  if (!session.url) throw new Error("Stripe did not return a checkout URL.");
  return { url: session.url, sessionId: session.id };
}

export async function refundSession(sessionId: string, reason?: string): Promise<void> {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["payment_intent"],
  });
  const intent = session.payment_intent;
  const intentId = typeof intent === "string" ? intent : intent?.id;
  if (!intentId) return;
  await stripe.refunds.create({
    payment_intent: intentId,
    reason: "requested_by_customer",
    metadata: reason ? { reason } : undefined,
  });
}
