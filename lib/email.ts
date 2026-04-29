import { Resend } from "resend";
import type { Project } from "./db/schema.ts";

let _resend: Resend | null = null;
function getResend(): Resend {
  if (_resend) return _resend;
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not set.");
  _resend = new Resend(key);
  return _resend;
}

const from = () => process.env.EMAIL_FROM ?? "shmmm-designer <noreply@example.com>";
const adminEmail = () => process.env.ADMIN_EMAIL ?? "";
const appUrl = () => process.env.APP_URL ?? "http://localhost:3000";

function htmlShell(title: string, body: string): string {
  return `<!doctype html>
<html><body style="font-family: -apple-system, system-ui, sans-serif; color: #1a1a1a; max-width: 560px; margin: 0 auto; padding: 32px 16px; line-height: 1.55;">
<h1 style="font-size: 22px; margin: 0 0 16px;">${title}</h1>
${body}
<hr style="border: 0; border-top: 1px solid #e5e5e5; margin: 32px 0 16px;">
<p style="font-size: 12px; color: #888; margin: 0;">shmmm-designer</p>
</body></html>`;
}

export async function sendProjectReady(project: Project): Promise<void> {
  const link = `${appUrl()}/p/${project.token}/concepts`;
  const res = await getResend().emails.send({
    from: from(),
    to: project.email,
    subject: "Your three concepts are ready",
    html: htmlShell(
      `Your three concepts for ${project.businessName} are ready`,
      `<p>We've put together three structurally different one-page websites for ${project.businessName}. Pick the one that feels right.</p>
       <p style="margin: 24px 0;"><a href="${link}" style="display:inline-block; background:#0F0F10; color:#F4F2EE; padding:14px 22px; text-decoration:none; font-weight:500;">View your concepts →</a></p>
       <p style="font-size: 13px; color: #666;">This link is private to you. Don't share it.</p>`,
    ),
  });
  if (res.error) throw new Error(`Resend: ${res.error.name} — ${res.error.message}`);
}

export async function sendProjectFailedRefund(project: Project): Promise<void> {
  await getResend().emails.send({
    from: from(),
    to: project.email,
    subject: "Sorry — we couldn't generate your concepts",
    html: htmlShell(
      "Apologies",
      `<p>Something went wrong while generating concepts for ${project.businessName}. We've issued a full refund — you should see it on your card within a few business days.</p>
       <p>If you'd like to try again, just resubmit. We'd appreciate a reply with anything that might have caused the issue (specific business, image format, etc.).</p>`,
    ),
  });
}

export async function sendAdminPicked(project: Project, conceptOrdinal: number, kitId: string, bundleUrl: string): Promise<void> {
  if (!adminEmail()) return;
  await getResend().emails.send({
    from: from(),
    to: adminEmail(),
    subject: `[deploy] ${project.businessName} picked concept ${conceptOrdinal} (${kitId})`,
    html: htmlShell(
      `${project.businessName} is ready to deploy`,
      `<dl style="display:grid; grid-template-columns: 140px 1fr; gap: 8px;">
        <dt><strong>Customer</strong></dt><dd>${project.email}</dd>
        <dt><strong>Business</strong></dt><dd>${project.businessName}</dd>
        <dt><strong>Location</strong></dt><dd>${project.location}</dd>
        <dt><strong>Picked</strong></dt><dd>Concept ${conceptOrdinal} — ${kitId}</dd>
        <dt><strong>Notes</strong></dt><dd>${project.pickedNotes ?? "(none)"}</dd>
        <dt><strong>Bundle</strong></dt><dd><a href="${bundleUrl}">Download ZIP</a></dd>
       </dl>
       <p style="margin-top:24px;">Reach out to the customer within one business day to coordinate domain + DNS.</p>`,
    ),
  });
}

export async function sendAdminNewProject(project: Project): Promise<void> {
  if (!adminEmail()) return;
  await getResend().emails.send({
    from: from(),
    to: adminEmail(),
    subject: `[new] ${project.businessName} (${project.email})`,
    html: htmlShell(
      "New paid project",
      `<p>${project.email} just paid for concepts for <strong>${project.businessName}</strong> in ${project.location}.</p>
       <p>Pipeline is running. You'll get a follow-up if it fails.</p>`,
    ),
  });
}
