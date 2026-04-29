import { serve } from "inngest/next";
import { inngest } from "@/inngest/client.ts";
import { generateConceptsFn } from "@/inngest/pipeline.ts";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [generateConceptsFn],
});
