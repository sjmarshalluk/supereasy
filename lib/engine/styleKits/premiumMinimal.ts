import type { StyleKit } from "../schemas.ts";

export const premiumMinimal: StyleKit = {
  id: "premium-minimal",
  label: "Premium Minimal",
  description:
    "Sparse, confident, restrained. An asymmetric grid where most cells are intentionally empty. Tight tracking, near-monochrome, single sharp accent. The whitespace is the design.",
  layoutShape: "asymmetric-grid",
  typography: {
    headlineStack: `"Söhne Breit", "Neue Haas Grotesk Display", "GT America Mono", "Helvetica Neue", sans-serif`,
    bodyStack: `"Söhne", "Neue Haas Grotesk Text", "Helvetica Neue", sans-serif`,
    headlineWeight: 500,
    bodyWeight: 400,
    headlineLineHeight: 0.95,
    bodyLineHeight: 1.5,
    headlineLetterSpacing: "-0.04em",
    bodyLetterSpacing: "0.005em",
    bodySize: "15px",
    scale: [11, 13, 15, 18, 22, 32, 56, 96],
    headlineCase: "normal",
  },
  palette: {
    bg: "#F5F4F2",
    ink: "#0E0E0E",
    accent: "#FF3B0A",
    rule: "#0E0E0E",
    muted: "#8A8A87",
    surface: "#FFFFFF",
  },
  gridSystem: { columns: 16, gutter: 16, maxWidth: 1440 },
  rhythm: { sectionGap: 200, blockGap: 24 },
  cssSkeleton: `:root {
  --bg: #F5F4F2;
  --ink: #0E0E0E;
  --accent: #FF3B0A;
  --rule: #0E0E0E;
  --muted: #8A8A87;
  --surface: #FFFFFF;
  --headline: "Söhne Breit", "Neue Haas Grotesk Display", "GT America Mono", "Helvetica Neue", sans-serif;
  --body: "Söhne", "Neue Haas Grotesk Text", "Helvetica Neue", sans-serif;
  --maxw: 1440px;
  --gutter: 16px;
  --section-gap: 200px;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: var(--bg);
  color: var(--ink);
  font-family: var(--body);
  font-size: 15px;
  line-height: 1.5;
  letter-spacing: 0.005em;
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3 { font-family: var(--headline); font-weight: 500; line-height: 0.95; letter-spacing: -0.04em; margin: 0 0 0.4em; }
h1 { font-size: clamp(56px, 9vw, 160px); }
h2 { font-size: clamp(32px, 4.5vw, 64px); }
h3 { font-size: 18px; font-weight: 500; letter-spacing: -0.01em; }
p { margin: 0 0 1em; max-width: 52ch; }
a { color: var(--ink); text-decoration: none; border-bottom: 1px solid var(--ink); padding-bottom: 1px; }
a:hover { color: var(--accent); border-bottom-color: var(--accent); }
img { display: block; max-width: 100%; height: auto; border-radius: 0; filter: saturate(0.85); }
.container { max-width: var(--maxw); margin: 0 auto; padding: 0 var(--gutter); }
section { padding: var(--section-gap) 0; }
.grid16 { display: grid; grid-template-columns: repeat(16, 1fr); gap: 16px; align-items: start; }
.grid16 .col-1-7 { grid-column: 1 / span 7; }
.grid16 .col-2-6 { grid-column: 2 / span 6; }
.grid16 .col-9-7 { grid-column: 9 / span 7; }
.grid16 .col-11-5 { grid-column: 11 / span 5; }
.grid16 .col-1-16 { grid-column: 1 / span 16; }
.tag { font-family: var(--body); font-size: 11px; text-transform: uppercase; letter-spacing: 0.18em; color: var(--muted); }
.tag .dot { display: inline-block; width: 6px; height: 6px; background: var(--accent); margin-right: 6px; vertical-align: middle; }
.button {
  display: inline-block;
  background: transparent;
  color: var(--ink);
  border: 0;
  border-bottom: 1px solid var(--ink);
  border-radius: 0;
  padding: 4px 0;
  font-family: var(--body);
  font-size: 14px;
  letter-spacing: 0.005em;
  text-decoration: none;
}
.button:hover { color: var(--accent); border-bottom-color: var(--accent); }
.numeric-stat { font-family: var(--headline); font-size: clamp(56px, 8vw, 120px); line-height: 0.9; letter-spacing: -0.04em; }
.numeric-stat .label { display: block; font-family: var(--body); font-size: 11px; text-transform: uppercase; letter-spacing: 0.18em; color: var(--muted); margin-top: 12px; }
.review-min { padding-top: 24px; border-top: 1px solid var(--rule); }
.review-min .quote { font-family: var(--headline); font-size: 22px; line-height: 1.25; letter-spacing: -0.02em; max-width: 30ch; }
.review-min .meta { font-size: 11px; text-transform: uppercase; letter-spacing: 0.18em; color: var(--muted); margin-top: 16px; }
.hours-min { font-family: var(--headline); font-size: 18px; letter-spacing: -0.01em; }
.hours-min div { display: grid; grid-template-columns: 60px 1fr; gap: 16px; padding: 8px 0; border-bottom: 1px solid var(--rule); }
.hours-min .label { color: var(--muted); font-family: var(--body); font-size: 11px; text-transform: uppercase; letter-spacing: 0.18em; align-self: center; }
.map-min { aspect-ratio: 16 / 9; }
.map-min iframe { width: 100%; height: 100%; border: 0; filter: grayscale(1) contrast(1.05); }
@media (max-width: 900px) {
  .grid16 { grid-template-columns: 1fr; }
  .grid16 [class^="col-"] { grid-column: 1 / -1; }
  section { padding: 100px 0; }
}`,
  antiPatterns: [
    "Do not use Inter, Roboto, Open Sans, or rounded-friendly humanist sans. Use Söhne / Neue Haas Grotesk-style neo-grotesque.",
    "Do not use border-radius anywhere. Sharp corners only.",
    "Do not use box-shadow under any condition.",
    "Do not use gradient backgrounds. Solid var(--bg) only.",
    "Do not center the page. Use the 16-column .grid16 with intentional empty columns.",
    "Do not fill all the columns. Leave at least 30% of grid cells empty.",
    "Do not use a 3-column feature grid. Use offset col-9-7 against col-1-7 with whitespace between.",
    "Do not use solid filled CTA buttons. CTAs are 1px-bordered text links (.button class).",
    "Do not use multiple accent colors. Only var(--accent) (single saturated red-orange) and only sparingly.",
    "Do not use stars or emoji for ratings. Express ratings as a numeric stat (e.g., 4.7 / 5).",
  ],
  sectionTemplates: {
    hero: "huge-headline-col-1-7-with-tag-col-11-5",
    about: "asymmetric-7-7-with-empty-gutter",
    services: "asymmetric-7-7-with-empty-gutter",
    reviews: "review-min-stack-col-9-7",
    gallery: "single-large-image-col-1-16-with-tag",
    map: "map-min-col-1-7-with-address-col-9-7",
    hours: "hours-min-col-9-7",
    contact: "asymmetric-7-7-with-empty-gutter",
    cta: "huge-statement-col-1-16-with-text-link",
    instagram: "labeled-placeholder-block",
    menu: "asymmetric-7-7-with-empty-gutter",
    faq: "asymmetric-7-7-with-empty-gutter",
  },
};
