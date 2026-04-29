import type { StyleKit } from "../schemas.ts";

export const boldPoster: StyleKit = {
  id: "bold-poster",
  label: "Bold Poster",
  description:
    "Each section is a full-width colored block with massive display type and aggressive hierarchy. Reads like a sequence of posters scrolled together. Confident, memorable, designed to be remembered after one look.",
  layoutShape: "poster-blocks",
  typography: {
    headlineStack: `"Söhne Breit Kraftig", "GT Super Display", "Druk", "Neue Haas Grotesk Display", "Helvetica Neue", sans-serif`,
    bodyStack: `"Söhne Mono", "JetBrains Mono", "GT America Mono", ui-monospace, monospace`,
    headlineWeight: 800,
    bodyWeight: 400,
    headlineLineHeight: 0.85,
    bodyLineHeight: 1.55,
    headlineLetterSpacing: "-0.035em",
    bodyLetterSpacing: "0.01em",
    bodySize: "15px",
    scale: [12, 14, 15, 18, 24, 40, 80, 160],
    headlineCase: "uppercase",
  },
  palette: {
    bg: "#0F1112",
    ink: "#F2EFE7",
    accent: "#F0D24A",
    rule: "#F2EFE7",
    muted: "#8E8A82",
    surface: "#D43F1D",
  },
  gridSystem: { columns: 12, gutter: 32, maxWidth: 1600 },
  rhythm: { sectionGap: 0, blockGap: 32 },
  cssSkeleton: `:root {
  --bg: #0F1112;
  --ink: #F2EFE7;
  --accent: #F0D24A;
  --rule: #F2EFE7;
  --muted: #8E8A82;
  --surface: #D43F1D;
  --headline: "Söhne Breit Kraftig", "GT Super Display", "Druk", "Neue Haas Grotesk Display", "Helvetica Neue", sans-serif;
  --body: "Söhne Mono", "JetBrains Mono", "GT America Mono", ui-monospace, monospace;
  --gutter: 32px;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: var(--bg);
  color: var(--ink);
  font-family: var(--body);
  font-size: 15px;
  line-height: 1.55;
  letter-spacing: 0.01em;
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3 {
  font-family: var(--headline);
  font-weight: 800;
  line-height: 0.85;
  letter-spacing: -0.035em;
  text-transform: uppercase;
  margin: 0 0 0.3em;
}
h1 { font-size: clamp(72px, 14vw, 220px); }
h2 { font-size: clamp(48px, 8vw, 140px); }
h3 { font-size: clamp(24px, 3vw, 40px); }
p { margin: 0 0 1em; max-width: 60ch; }
a { color: inherit; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
img { display: block; max-width: 100%; height: auto; border-radius: 0; }
.poster {
  padding: 96px var(--gutter);
  min-height: 60vh;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-bottom: 4px solid var(--rule);
}
.poster.dark { background: var(--bg); color: var(--ink); }
.poster.light { background: var(--ink); color: var(--bg); --rule: #0F1112; }
.poster.accent { background: var(--accent); color: var(--bg); --rule: #0F1112; }
.poster.surface { background: var(--surface); color: var(--ink); --rule: #F2EFE7; }
.poster .meta {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 32px;
  align-items: end;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.16em;
}
.poster .meta .number { font-family: var(--headline); font-size: 60px; line-height: 1; letter-spacing: -0.04em; }
.poster .body { padding: 64px 0; }
.poster .body p { font-family: var(--body); font-size: 18px; line-height: 1.5; max-width: 60ch; }
.button {
  display: inline-block;
  background: var(--accent);
  color: var(--bg);
  border: 0;
  border-radius: 0;
  padding: 18px 28px;
  font-family: var(--headline);
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  font-size: 22px;
  text-decoration: none;
}
.button.outline { background: transparent; border: 3px solid currentColor; color: inherit; }
.review-poster { display: grid; grid-template-columns: 1fr; gap: 32px; padding: 32px 0; border-top: 2px solid var(--rule); }
.review-poster .quote { font-family: var(--headline); font-size: clamp(28px, 4.5vw, 56px); line-height: 0.95; letter-spacing: -0.025em; text-transform: uppercase; }
.review-poster .cite { font-size: 12px; text-transform: uppercase; letter-spacing: 0.16em; }
.hours-poster { font-family: var(--headline); font-size: clamp(40px, 6vw, 96px); line-height: 0.95; text-transform: uppercase; letter-spacing: -0.035em; }
.hours-poster .row { display: grid; grid-template-columns: 1fr auto; gap: 32px; padding: 16px 0; border-bottom: 2px solid var(--rule); }
.map-poster { aspect-ratio: 21 / 9; }
.map-poster iframe { width: 100%; height: 100%; border: 0; filter: grayscale(1) contrast(1.4) invert(0.92); }
@media (max-width: 720px) {
  .poster { padding: 56px 24px; min-height: auto; }
  .poster .meta { grid-template-columns: 1fr; gap: 12px; }
}`,
  antiPatterns: [
    "Do not use Inter, Helvetica Light, or any thin/regular weight for display headlines. Headlines are 800 weight, uppercase, tightly tracked.",
    "Do not use serif fonts anywhere.",
    "Do not use border-radius greater than 0.",
    "Do not use box-shadow.",
    "Do not use linear-gradient or radial-gradient. Use solid background colors only — each section is a single solid color block.",
    "Do not use a single uniform background. Alternate .poster.dark / .poster.light / .poster.accent / .poster.surface across sections.",
    "Do not use lowercase headlines. All h1, h2, h3 are uppercase.",
    "Do not use icon-card grids. Use .review-poster blocks or .hours-poster rows or massive single statements.",
    "Do not center text by default. Posters are left-aligned with the .meta row at top and headline anchored bottom-left.",
    "Do not use small body type as ornament. Body is monospaced and used sparingly for captions/meta.",
    "Do not place a small CTA. CTAs are large with .button class — 22px+ headline-style type, accent background.",
  ],
  sectionTemplates: {
    hero: "poster-dark-with-meta-and-massive-headline",
    about: "poster-light-with-meta-and-paragraph",
    services: "poster-accent-with-numbered-list",
    menu: "poster-accent-with-numbered-list",
    reviews: "poster-light-with-review-poster-stack",
    gallery: "poster-image-full-bleed",
    map: "poster-dark-with-map-poster",
    hours: "poster-surface-with-hours-poster",
    contact: "poster-light-with-contact-monospace",
    cta: "poster-accent-with-massive-statement-and-button",
    faq: "poster-light-with-stacked-uppercase-disclosure",
    instagram: "labeled-placeholder-poster",
  },
};
