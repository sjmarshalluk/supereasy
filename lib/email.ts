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

const from = () => process.env.EMAIL_FROM ?? "Super Easy <noreply@example.com>";
const adminEmail = () => process.env.ADMIN_EMAIL ?? "";
const appUrl = () => process.env.APP_URL ?? "http://localhost:3000";

function htmlShell(title: string, body: string): string {
  return `<!doctype html>
<html><body style="font-family: -apple-system, system-ui, sans-serif; color: #1a1a1a; max-width: 560px; margin: 0 auto; padding: 32px 16px; line-height: 1.55;">
<h1 style="font-size: 22px; margin: 0 0 16px;">${title}</h1>
${body}
<hr style="border: 0; border-top: 1px solid #e5e5e5; margin: 32px 0 16px;">
<p style="font-size: 12px; color: #888; margin: 0;">Super Easy</p>
</body></html>`;
}

export async function sendProjectReady(project: Project): Promise<void> {
  const link = `${appUrl()}/p/${project.token}/result`;
  const res = await getResend().emails.send({
    from: from(),
    to: project.email,
    subject: "Your website is ready",
    html: htmlShell(
      `Your website for ${project.businessName} is ready`,
      `<p>We've designed and built a custom one-page website for ${project.businessName}. Open the link below to see it in full.</p>
       <p style="margin: 24px 0;"><a href="${link}" style="display:inline-block; background:#2a5b3e; color:#fbfaf6; padding:14px 22px; text-decoration:none; font-weight:500; border-radius:999px;">View your website →</a></p>
       <p>We'll be in touch within one business day to coordinate getting it live on your domain.</p>
       <p style="font-size: 13px; color: #666;">This link is private to you. Don't share it.</p>`,
    ),
  });
  if (res.error) throw new Error(`Resend: ${res.error.name} — ${res.error.message}`);
}

export async function sendProjectFailedRefund(project: Project): Promise<void> {
  const res = await getResend().emails.send({
    from: from(),
    to: project.email,
    subject: "Sorry — we couldn't generate your website",
    html: htmlShell(
      "Apologies",
      `<p>Something went wrong while generating the website for ${project.businessName}. We've issued a full refund — you should see it on your card within a few business days.</p>
       <p>If you'd like to try again, just resubmit. We'd appreciate a reply with anything that might have caused the issue (specific business, image format, etc.).</p>`,
    ),
  });
  if (res.error) throw new Error(`Resend: ${res.error.name} — ${res.error.message}`);
}

export async function sendAdminPicked(project: Project, _conceptOrdinal: number, kitId: string, bundleUrl: string): Promise<void> {
  if (!adminEmail()) return;
  const res = await getResend().emails.send({
    from: from(),
    to: adminEmail(),
    subject: `[deploy] ${project.businessName} (${kitId})`,
    html: htmlShell(
      `${project.businessName} is ready to deploy`,
      `<dl style="display:grid; grid-template-columns: 140px 1fr; gap: 8px;">
        <dt><strong>Customer</strong></dt><dd>${project.email}</dd>
        <dt><strong>Business</strong></dt><dd>${project.businessName}</dd>
        <dt><strong>Location</strong></dt><dd>${project.location}</dd>
        <dt><strong>Style kit</strong></dt><dd>${kitId}</dd>
        <dt><strong>Notes</strong></dt><dd>${project.pickedNotes ?? "(none)"}</dd>
        <dt><strong>Bundle</strong></dt><dd><a href="${bundleUrl}">Download ZIP</a></dd>
       </dl>
       <p style="margin-top:24px;">Reach out to the customer within one business day to coordinate domain + DNS.</p>`,
    ),
  });
  if (res.error) throw new Error(`Resend: ${res.error.name} — ${res.error.message}`);
}

export async function sendAdminNewProject(project: Project): Promise<void> {
  if (!adminEmail()) return;
  const res = await getResend().emails.send({
    from: from(),
    to: adminEmail(),
    subject: `[new] ${project.businessName} (${project.email})`,
    html: htmlShell(
      "New paid project",
      `<p>${project.email} just paid for a website for <strong>${project.businessName}</strong> in ${project.location}.</p>
       <p>Pipeline is running. You'll get a follow-up if it fails.</p>`,
    ),
  });
  if (res.error) throw new Error(`Resend: ${res.error.name} — ${res.error.message}`);
}
