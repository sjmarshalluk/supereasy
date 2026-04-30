"use client";

import type { KitSummary } from "@/lib/engine/kitSummaries.ts";

interface Props {
  kits: KitSummary[];
  selected: string | null;
  onChange: (selected: string) => void;
  demoBaseUrl?: string;
}

export function KitPicker({ kits, selected, onChange, demoBaseUrl }: Props) {
  return (
    <div className="kit-grid">
      {kits.map((kit) => {
        const isSelected = selected === kit.id;
        const exampleUrl = demoBaseUrl
          ? `${demoBaseUrl.replace(/\/$/, "")}/${kit.id}/index.html`
          : null;
        return (
          <div
            key={kit.id}
            className={`kit-tile ${isSelected ? "is-selected" : ""}`}
            role="button"
            tabIndex={0}
            aria-pressed={isSelected}
            onClick={() => onChange(kit.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onChange(kit.id);
              }
            }}
          >
            <div
              className="kit-preview"
              style={{
                background: kit.bg,
                color: kit.ink,
                fontFamily: kit.headlineStack,
                textTransform: kit.headlineCase === "uppercase" ? "uppercase" : "none",
              }}
            >
              <span className="kit-preview__sample">{kit.sampleHeadline}</span>
              <div className="kit-preview__swatches">
                <span style={{ background: kit.ink }} />
                <span style={{ background: kit.accent }} />
                {kit.surface ? <span style={{ background: kit.surface }} /> : null}
              </div>
            </div>
            <div className="kit-meta">
              <strong>{kit.label}</strong>
              <small>{kit.layoutShape.replace(/-/g, " ")}</small>
              {exampleUrl ? (
                <a
                  href={exampleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="kit-tile__example"
                  onClick={(e) => e.stopPropagation()}
                >
                  View example →
                </a>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
