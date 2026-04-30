import { redirect } from "next/navigation";
import { Form } from "@/components/Form.tsx";
import { getKitSummaries } from "@/lib/engine/kitSummaries.ts";
import { StyleKitId } from "@/lib/engine/schemas.ts";

interface Props {
  searchParams: Promise<{ kit?: string }>;
}

export default async function StartDetails({ searchParams }: Props) {
  const { kit } = await searchParams;
  const parsed = StyleKitId.safeParse(kit);
  if (!parsed.success) redirect("/start");

  const kitSummary = getKitSummaries().find((k) => k.id === parsed.data);
  if (!kitSummary) redirect("/start");

  return (
    <main className="landing">
      <header className="landing-header">
        <p className="eyebrow">Super Easy</p>
        <h1>
          Tell us about your business.
          <br />
          <span className="accent">Three minutes.</span>
        </h1>
        <p className="lede">
          Drop in your name, location, and a few photos. We'll design a custom one-page website
          using the <strong>{kitSummary.label}</strong> template you picked, then get it live on
          your domain.
        </p>
      </header>
      <Form styleKit={parsed.data} kitLabel={kitSummary.label} />
      <footer className="landing-footer">
        <p>$49 per project · refunded automatically if generation fails · we email when ready</p>
      </footer>
    </main>
  );
}
