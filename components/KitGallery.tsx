"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { KitPicker } from "./KitPicker.tsx";
import type { KitSummary } from "@/lib/engine/kitSummaries.ts";

interface Props {
  kits: KitSummary[];
  demoBaseUrl?: string;
}

export function KitGallery({ kits, demoBaseUrl }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initial = searchParams.get("kit");
  const validInitial = kits.some((k) => k.id === initial) ? initial : null;
  const [selected, setSelected] = useState<string | null>(validInitial);

  useEffect(() => {
    if (selected) {
      const params = new URLSearchParams(window.location.search);
      params.set("kit", selected);
      window.history.replaceState({}, "", `?${params.toString()}`);
    }
  }, [selected]);

  function handleContinue() {
    if (!selected) return;
    router.push(`/start/details?kit=${selected}`);
  }

  return (
    <>
      <KitPicker
        kits={kits}
        selected={selected}
        onChange={setSelected}
        demoBaseUrl={demoBaseUrl}
      />
      <div className="kit-gallery__continue">
        <button
          type="button"
          className="btn-primary"
          onClick={handleContinue}
          disabled={!selected}
        >
          Continue →
        </button>
        {!selected ? (
          <p className="muted small">Pick a template to continue.</p>
        ) : null}
      </div>
    </>
  );
}
