"use client";

import { useState } from "react";
import { SectionChips } from "./SectionChips.tsx";
import { ImageDropzone, type DroppedImage } from "./ImageDropzone.tsx";

interface Props {
  styleKit: string;
  kitLabel: string;
}

export function Form({ styleKit, kitLabel }: Props) {
  const [businessName, setBusinessName] = useState("");
  const [location, setLocation] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [tone, setTone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [sections, setSections] = useState<string[]>([
    "hero",
    "about",
    "reviews",
    "map",
    "hours",
    "contact",
  ]);
  const [files, setFiles] = useState<DroppedImage[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid =
    businessName.trim().length > 1 &&
    location.trim().length > 1 &&
    /\S+@\S+\.\S+/.test(email) &&
    sections.length > 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const initRes = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName,
          location,
          businessType: businessType || undefined,
          websiteUrl: websiteUrl || undefined,
          tone: tone || undefined,
          email,
          notes: notes || undefined,
          sections,
          styleKit,
          assets: files.map((f) => ({
            filename: f.file.name,
            contentType: f.file.type,
            size: f.file.size,
          })),
        }),
      });
      if (!initRes.ok) {
        const detail = await initRes.text();
        throw new Error(detail || "Couldn't start checkout.");
      }
      const init = (await initRes.json()) as {
        projectId: string;
        token: string;
        uploadUrls: { filename: string; r2Key: string; uploadUrl: string }[];
        checkoutUrl: string;
      };

      if (files.length > 0) {
        const ordered = pairFilesToUploads(files, init.uploadUrls);
        await Promise.all(
          ordered.map(({ file, uploadUrl }) =>
            fetch(uploadUrl, {
              method: "PUT",
              headers: { "Content-Type": file.type },
              body: file,
            }).then((r) => {
              if (!r.ok) throw new Error(`Upload failed for ${file.name} (${r.status})`);
            }),
          ),
        );
      }

      window.location.href = init.checkoutUrl;
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <p className="form-kit-summary">
        Building your <strong>{kitLabel}</strong> site.{" "}
        <a href={`/start?kit=${styleKit}`} className="form-kit-summary__change">
          Change template
        </a>
      </p>

      <section className="form-section">
        <h2>1. Tell us about the business</h2>
        <div className="field-grid">
          <Field
            label="Business name"
            required
            value={businessName}
            onChange={setBusinessName}
            placeholder="Finnriver Farm & Cidery"
          />
          <Field
            label="City / location"
            required
            value={location}
            onChange={setLocation}
            placeholder="Chimacum, WA"
          />
          <Field
            label="Business type"
            value={businessType}
            onChange={setBusinessType}
            placeholder="Farm cidery and taproom"
          />
          <Field
            label="Existing website (optional)"
            value={websiteUrl}
            onChange={setWebsiteUrl}
            placeholder="https://example.com"
            type="url"
          />
          <Field
            label="Tone / voice"
            value={tone}
            onChange={setTone}
            placeholder="warm, place-rooted, confident"
          />
          <Field
            label="Your email"
            required
            value={email}
            onChange={setEmail}
            placeholder="you@business.com"
            type="email"
          />
        </div>
        <label className="field">
          <span>Anything we should know about the brand?</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Avoid corporate craft-beverage tropes (mountain silhouettes, &quot;small-batch&quot; cliches)."
          />
        </label>
      </section>

      <section className="form-section">
        <h2>2. Which sections do you want?</h2>
        <p className="muted">Pick any. Hero, About, and Contact are the usual minimum.</p>
        <SectionChips selected={sections} onChange={setSections} />
      </section>

      <section className="form-section">
        <h2>3. Drop in your photos &amp; logo</h2>
        <p className="muted">
          Optional but recommended. We'll auto-detect logos and pick the best photo for each
          section based on what's actually in it.
        </p>
        <ImageDropzone files={files} onChange={setFiles} />
      </section>

      <section className="form-section submit-section">
        <div className="price-line">
          <span>One-time fee</span>
          <strong>$49</strong>
        </div>
        <button type="submit" disabled={!valid || submitting} className="primary">
          {submitting ? "Starting checkout…" : "Pay & build my website →"}
        </button>
        {!valid ? (
          <p className="muted small">
            {summarizeMissing({ businessName, location, email, sections })}
          </p>
        ) : null}
        {error ? <p className="form-error">{error}</p> : null}
      </section>
    </form>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
}

function Field({ label, value, onChange, placeholder, required, type = "text" }: FieldProps) {
  return (
    <label className="field">
      <span>
        {label}
        {required ? <em>*</em> : null}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
      />
    </label>
  );
}

function summarizeMissing(args: {
  businessName: string;
  location: string;
  email: string;
  sections: string[];
}): string {
  const missing: string[] = [];
  if (args.businessName.trim().length < 2) missing.push("business name");
  if (args.location.trim().length < 2) missing.push("location");
  if (!/\S+@\S+\.\S+/.test(args.email)) missing.push("a valid email");
  if (args.sections.length === 0) missing.push("at least one section");
  return `Still need ${missing.join(", ")}.`;
}

function pairFilesToUploads(
  files: DroppedImage[],
  uploadUrls: { filename: string; r2Key: string; uploadUrl: string }[],
): { file: File; uploadUrl: string }[] {
  return files.map((f, i) => ({ file: f.file, uploadUrl: uploadUrls[i].uploadUrl }));
}
