"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Event {
  step: string;
  status: "started" | "completed" | "failed";
  detail?: string | null;
  createdAt: string;
}

interface StatusResponse {
  status: string;
  businessName: string;
  events: Event[];
}

const STEP_LABELS: Record<string, string> = {
  "load-project": "Loading your details",
  "fetch-place": "Looking up your business on Google",
  "build-asset-index": "Reading your photos",
  "caption-assets": "Studying each photo",
  brief: "Writing your brand brief",
  "concept-plans": "Sketching three directions",
  "publish-assets": "Preparing assets",
  "render-concept-1": "Building concept 1",
  "render-concept-2": "Building concept 2",
  "render-concept-3": "Building concept 3",
  "mark-ready": "Wrapping up",
};
const ORDER = Object.keys(STEP_LABELS);

interface Props {
  token: string;
  initialStatus: string;
}

export function StatusPoller({ token, initialStatus }: Props) {
  const router = useRouter();
  const [data, setData] = useState<StatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      try {
        const res = await fetch(`/api/status/${token}`);
        if (!res.ok) throw new Error(`status ${res.status}`);
        const json = (await res.json()) as StatusResponse;
        if (cancelled) return;
        setData(json);
        if (json.status === "ready") {
          router.replace(`/p/${token}/concepts`);
          return;
        }
        if (json.status === "picked") {
          router.replace(`/p/${token}/picked`);
          return;
        }
        timer = setTimeout(poll, 2500);
      } catch (err) {
        if (cancelled) return;
        setError((err as Error).message);
        timer = setTimeout(poll, 5000);
      }
    }
    poll();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [token, router]);

  const status = data?.status ?? initialStatus;
  const events = data?.events ?? [];
  const stepStates = stepStatesFromEvents(events);

  if (status === "failed" || status === "refunded") {
    return (
      <div className="status-failed">
        <h2>Something went wrong.</h2>
        <p>
          We couldn't generate your concepts. We've issued a full refund — it should land on your
          card within a few business days. If you'd like to try again, head back to{" "}
          <a href="/">the form</a>. Sorry about that.
        </p>
      </div>
    );
  }

  return (
    <div className="status-list">
      <ol>
        {ORDER.map((stepId) => {
          const state = stepStates.get(stepId) ?? "pending";
          return (
            <li key={stepId} className={`status-step status-step--${state}`}>
              <span className="status-step__indicator">
                {state === "completed" ? "✓" : state === "started" ? "…" : state === "failed" ? "✕" : ""}
              </span>
              <span className="status-step__label">{STEP_LABELS[stepId]}</span>
            </li>
          );
        })}
      </ol>
      {error ? (
        <p className="status-error">Connection hiccup — retrying in a moment. ({error})</p>
      ) : null}
    </div>
  );
}

function stepStatesFromEvents(events: Event[]): Map<string, "pending" | "started" | "completed" | "failed"> {
  const map = new Map<string, "started" | "completed" | "failed">();
  for (const e of events) {
    const prev = map.get(e.step);
    // Latest status wins; failed/completed override "started".
    if (!prev || (prev === "started" && e.status !== "started")) {
      map.set(e.step, e.status);
    }
  }
  return map as Map<string, "pending" | "started" | "completed" | "failed">;
}
