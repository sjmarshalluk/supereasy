import { Suspense } from "react";
import { KitGallery } from "@/components/KitGallery.tsx";
import { getKitSummaries } from "@/lib/engine/kitSummaries.ts";

export default function Start() {
  const kits = getKitSummaries();
  const demoBaseUrl = process.env.R2_PUBLIC_BASE_URL
    ? `${process.env.R2_PUBLIC_BASE_URL.replace(/\/$/, "")}/demos`
    : undefined;

  return (
    <main className="kit-gallery-page">
      <header className="kit-gallery-page__header">
        <p className="eyebrow">Super Easy</p>
        <h1>
          Pick a creative <span className="italic">direction.</span>
        </h1>
        <p className="lede">
          Six structurally distinct templates. Each one fits a particular kind of business — pick
          the one that matches your vibe. We'll fill in your details next.
        </p>
      </header>
      <Suspense fallback={null}>
        <KitGallery kits={kits} demoBaseUrl={demoBaseUrl} />
      </Suspense>
      <footer className="landing-footer">
        <p>$49 per project · refunded automatically if generation fails · we email when ready</p>
      </footer>
    </main>
  );
}
