"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Concept {
  id: string;
  ordinal: number;
  kitId: string;
  conceptName: string;
  designIntent: string;
  previewUrl: string;
}

interface Props {
  token: string;
  concepts: Concept[];
}

export function ConceptsPreview({ token, concepts }: Props) {
  const router = useRouter();
  const [picking, setPicking] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  async function pick(conceptId: string) {
    setPicking(conceptId);
    setError(null);
    try {
      const res = await fetch("/api/pick", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, conceptId }),
      });
      if (!res.ok) {
        const detail = await res.text();
        throw new Error(detail || "Couldn't record pick.");
      }
      router.replace(`/p/${token}/picked`);
    } catch (err) {
      setError((err as Error).message);
      setPicking(null);
    }
  }

  return (
    <>
      <div className={`concepts-grid ${expanded ? "is-expanded" : ""}`}>
        {concepts.map((c) => (
          <div
            key={c.id}
            className={`concept-card ${expanded === c.id ? "is-expanded" : ""}`}
          >
            <div className="concept-card__meta">
              <span className="ordinal">Concept {c.ordinal}</span>
              <strong>{c.conceptName}</strong>
              <small className="muted">{c.designIntent}</small>
            </div>
            <div className="concept-card__frame">
              <iframe
                src={c.previewUrl}
                title={c.conceptName}
                loading="lazy"
                sandbox="allow-same-origin"
              />
              <button
                type="button"
                className="concept-card__expand"
                onClick={() => setExpanded(expanded === c.id ? null : c.id)}
              >
                {expanded === c.id ? "Shrink ↘" : "Expand ↗"}
              </button>
            </div>
            <div className="concept-card__actions">
              <a href={c.previewUrl} target="_blank" rel="noreferrer" className="link-button">
                Open in new tab →
              </a>
              <button
                type="button"
                className="primary"
                onClick={() => pick(c.id)}
                disabled={picking !== null}
              >
                {picking === c.id ? "Picking…" : "Use this one"}
              </button>
            </div>
          </div>
        ))}
      </div>
      {error ? <p className="form-error">{error}</p> : null}
    </>
  );
}
