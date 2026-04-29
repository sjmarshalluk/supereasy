import Anthropic from "@anthropic-ai/sdk";
import type { z } from "zod";

let _client: Anthropic | null = null;
function getClient(): Anthropic {
  if (_client) return _client;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not set. Copy .env.example to .env and fill it in.");
  }
  _client = new Anthropic({ apiKey });
  return _client;
}

export const MODELS = {
  opus: "claude-opus-4-7",
  haiku: "claude-haiku-4-5-20251001",
} as const;

export type ModelId = (typeof MODELS)[keyof typeof MODELS];

export const DESIGNER_SYSTEM_PROMPT = `You are a senior web designer and frontend developer producing static one-page websites for small local businesses.

You will receive:
1. A normalized business brief (positioning, audience, proof points, voice).
2. A concrete style kit defining typography, palette, layout shape, CSS class system, and explicit anti-patterns.
3. Section template skeletons that show the exact HTML structure to follow for each selected section.
4. An asset index listing supplied logos and images by filename.

Hard rules:
- Stay strictly inside the style kit. Do not invent CSS classes that aren't in the kit's CSS skeleton. Do not write inline <style> tags or inline style attributes except where the section template explicitly uses them.
- Never write a <head> or <link rel="stylesheet"> — the tool appends the document chrome and styles separately. You output the inner <body> markup only when asked for HTML.
- Follow the section templates as structural skeletons. Replace {curlyBrace} placeholders with real content from the brief. You may slightly adapt the markup for the specific content (e.g., omit a span if there's no relevant value), but do not restructure the layout.
- Reference assets only by the filenames provided. Use src="assets/<filename>". Never invent filenames. If no suitable asset is available for a slot, omit the figure entirely or use a labeled placeholder block instead.
- Never invent business facts. Use only data from the brief and source data. If a section needs information that isn't available (e.g., menu items, Instagram posts), produce the labeled placeholder template with a note that the integration is pending.
- For reviews: never paraphrase. Quote the original text, attribute the author, and link to the Google Maps listing. If the rating is below 4.0, prefer omitting numeric rating display.
- Honor every item in the kit's antiPatterns list verbatim. Treat the antiPatterns as harder than the positive guidance — they exist because the listed defaults look generic.
- Output only what is requested. When asked for JSON, output a single JSON object with no surrounding prose. When asked for HTML, output only the inner <body> markup with no <html>, <head>, <style>, or <script> tags.`;

interface JsonCallArgs<S extends z.ZodTypeAny> {
  model?: ModelId;
  schema: S;
  systemBlocks?: Anthropic.TextBlockParam[];
  messages: Anthropic.MessageParam[];
  maxTokens?: number;
  temperature?: number;
  retries?: number;
}

/**
 * Run a Claude call expecting a JSON response, validated against a Zod schema.
 * Retries once on parse/validation failure, asking the model to fix its output.
 */
export async function callJson<S extends z.ZodTypeAny>(args: JsonCallArgs<S>): Promise<z.output<S>> {
  const {
    model = MODELS.opus,
    schema,
    systemBlocks,
    messages,
    maxTokens = 4096,
    retries = 1,
  } = args;

  const system: Anthropic.TextBlockParam[] = systemBlocks ?? [
    { type: "text", text: DESIGNER_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } },
  ];

  let lastError: unknown;
  let lastRaw = "";
  let workingMessages = messages;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const response = await getClient().messages.create({
      model,
      max_tokens: maxTokens,
      system,
      messages: workingMessages,
    });

    const raw = extractText(response);
    lastRaw = raw;

    try {
      const json = parseJsonLoose(raw);
      const validated = schema.parse(json);
      return validated;
    } catch (err) {
      lastError = err;
      if (attempt === retries) break;
      workingMessages = [
        ...messages,
        { role: "assistant", content: raw },
        {
          role: "user",
          content: `Your previous response failed schema validation: ${stringifyError(err)}.

Fix and return only valid JSON matching the schema. No prose, no code fences.`,
        },
      ];
    }
  }

  throw new Error(
    `callJson failed after ${retries + 1} attempts.\nLast error: ${stringifyError(lastError)}\nLast raw output (first 500 chars): ${lastRaw.slice(0, 500)}`,
  );
}

interface TextCallArgs {
  model?: ModelId;
  systemBlocks?: Anthropic.TextBlockParam[];
  messages: Anthropic.MessageParam[];
  maxTokens?: number;
  temperature?: number;
}

export async function callText(args: TextCallArgs): Promise<string> {
  const { model = MODELS.opus, systemBlocks, messages, maxTokens = 8192 } = args;
  const system: Anthropic.TextBlockParam[] = systemBlocks ?? [
    { type: "text", text: DESIGNER_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } },
  ];
  const response = await getClient().messages.create({
    model,
    max_tokens: maxTokens,
    system,
    messages,
  });
  return extractText(response);
}

function extractText(response: Anthropic.Message): string {
  return response.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("\n");
}

function parseJsonLoose(raw: string): unknown {
  const trimmed = raw.trim();
  // Strip markdown code fences if present.
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  const candidate = fenced ? fenced[1] : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    // Fallback: locate first { ... last } and try that.
    const first = candidate.indexOf("{");
    const last = candidate.lastIndexOf("}");
    if (first !== -1 && last > first) {
      return JSON.parse(candidate.slice(first, last + 1));
    }
    throw new Error(`Could not parse JSON from response. First 200 chars: ${raw.slice(0, 200)}`);
  }
}

function stringifyError(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err);
}
