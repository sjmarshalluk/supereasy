import { Form } from "@/components/Form.tsx";
import { getKitSummaries } from "@/lib/engine/kitSummaries.ts";

export default function Home() {
  const kits = getKitSummaries();
  return (
    <main className="landing">
      <header className="landing-header">
        <p className="eyebrow">shmmm-designer</p>
        <h1>
          Three website concepts for your business.
          <br />
          <span className="accent">Three minutes.</span>
        </h1>
        <p className="lede">
          Tell us your business name, drop in a few photos, pick three creative directions. We'll
          send back three structurally different one-page website concepts you can pick from. Then
          our team gets it live on your domain.
        </p>
      </header>
      <Form kits={kits} />
      <footer className="landing-footer">
        <p>$19 per project · refunded automatically if generation fails · we email when ready</p>
      </footer>
    </main>
  );
}
