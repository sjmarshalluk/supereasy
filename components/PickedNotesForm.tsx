"use client";

import { useState } from "react";

interface Props {
  token: string;
  initialNotes: string;
}

export function PickedNotesForm({ token, initialNotes }: Props) {
  const [notes, setNotes] = useState(initialNotes);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/pick/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, notes }),
      });
      if (!res.ok) throw new Error(await res.text());
      setSaved(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="picked-notes">
      <h2>Anything we should know?</h2>
      <p className="muted">
        Existing domain? Hosting preference? Things to migrate? Drop notes here and we'll fold them
        into the deploy.
      </p>
      <textarea
        rows={5}
        value={notes}
        onChange={(e) => {
          setNotes(e.target.value);
          setSaved(false);
        }}
        placeholder="e.g. We already own example.com — DNS is at Cloudflare. Old site has /menu and /events that we'd like to migrate."
      />
      <div className="picked-notes__actions">
        <button type="button" className="primary" onClick={save} disabled={saving}>
          {saving ? "Saving…" : saved ? "Saved ✓" : "Save notes"}
        </button>
        {error ? <span className="form-error">{error}</span> : null}
      </div>
    </section>
  );
}
