"use client";

import type { KitSummary } from "@/lib/engine/kitSummaries.ts";

interface Props {
  kits: KitSummary[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

export function KitPicker({ kits, selected, onChange }: Props) {
  function toggle(id: string) {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      if (selected.length >= 3) {
        onChange([...selected.slice(1), id]);
      } else {
        onChange([...selected, id]);
      }
    }
  }

  return (
    <div className="kit-grid">
      {kits.map((kit) => {
        const isSelected = selected.includes(kit.id);
        const ordinal = isSelected ? selected.indexOf(kit.id) + 1 : null;
        return (
          <button
            type="button"
            key={kit.id}
            onClick={() => toggle(kit.id)}
            className={`kit-tile ${isSelected ? "is-selected" : ""}`}
            aria-pressed={isSelected}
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
              {ordinal !== null ? <span className="kit-preview__ordinal">{ordinal}</span> : null}
            </div>
            <div className="kit-meta">
              <strong>{kit.label}</strong>
              <small>{kit.layoutShape.replace(/-/g, " ")}</small>
            </div>
          </button>
        );
      })}
    </div>
  );
}
