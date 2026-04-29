import type { StyleKit } from "../schemas.ts";

export const craftRustic: StyleKit = {
  id: "craft-rustic",
  label: "Craft Rustic",
  description:
    "Textural, handmade, grounded. A magazine-spread feel with full-bleed photos, mixed alignment, italic callouts, and earthy contrast. Strong sense of place and process.",
  layoutShape: "magazine-spread",
  typography: {
    headlineStack: `"Tiempos Headline", "GT Super", "Caslon", "Playfair Display", Georgia, serif`,
    bodyStack: `"GT Alpina", "Cardo", "Lora", Georgia, serif`,
    headlineWeight: 500,
    bodyWeight: 400,
    headlineLineHeight: 1.02,
    bodyLineHeight: 1.65,
    headlineLetterSpacing: "-0.025em",
    bodyLetterSpacing: "0",
    bodySize: "18px",
    scale: [13, 15, 18, 22, 28, 40, 60, 88],
    headlineCase: "normal",
  },
  palette: {
    bg: "#EFE8DA",
    ink: "#23211C",
    accent: "#5A6B3E",
    rule: "#23211C",
    muted: "#6B6258",
    surface: "#DDD2BC",
  },
  gridSystem: { columns: 12, gutter: 32, maxWidth: 1320 },
  rhythm: { sectionGap: 140, blockGap: 36 },
  cssSkeleton: `:root {
  --bg: #EFE8DA;
  --ink: #23211C;
  --accent: #5A6B3E;
  --rule: #23211C;
  --muted: #6B6258;
  --surface: #DDD2BC;
  --headline: "Tiempos Headline", "GT Super", "Caslon", "Playfair Display", Georgia, serif;
  --body: "GT Alpina", "Cardo", "Lora", Georgia, serif;
  --maxw: 1320px;
  --gutter: 32px;
  --section-gap: 140px;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: var(--bg);
  color: var(--ink);
  font-family: var(--body);
  font-size: 18px;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3 { font-family: var(--headline); font-weight: 500; line-height: 1.02; letter-spacing: -0.025em; margin: 0 0 0.4em; }
h1 { font-size: clamp(48px, 7vw, 96px); }
h2 { font-size: clamp(32px, 4vw, 60px); }
h3 { font-size: 22px; font-style: italic; font-weight: 400; }
p { margin: 0 0 1.2em; max-width: 58ch; }
em, .italic { font-style: italic; color: var(--accent); }
a { color: var(--ink); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 4px; }
img { display: block; max-width: 100%; height: auto; border-radius: 0; }
.container { max-width: var(--maxw); margin: 0 auto; padding: 0 var(--gutter); }
section { padding: var(--section-gap) 0; }
section + section { border-top: 2px solid var(--rule); }
.eyebrow { font-family: var(--body); font-style: italic; font-size: 15px; color: var(--accent); margin-bottom: 24px; }
.button {
  display: inline-block;
  border: 2px solid var(--ink);
  border-radius: 0;
  padding: 14px 26px;
  font-family: var(--body);
  font-style: italic;
  font-size: 17px;
  text-decoration: none;
  color: var(--ink);
  background: transparent;
}
.button:hover { background: var(--ink); color: var(--bg); }
.spread {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 32px;
  align-items: start;
}
.spread .lead { grid-column: 1 / span 7; }
.spread .aside { grid-column: 9 / span 4; padding-top: 60px; font-style: italic; color: var(--muted); }
.full-bleed-photo { width: 100vw; margin-left: calc(50% - 50vw); }
.full-bleed-photo img { width: 100%; height: auto; }
.full-bleed-photo figcaption { max-width: var(--maxw); margin: 16px auto 0; padding: 0 var(--gutter); font-style: italic; color: var(--muted); font-size: 15px; }
.pull-quote { font-family: var(--headline); font-size: clamp(28px, 3.8vw, 44px); line-height: 1.15; max-width: 22ch; }
.pull-quote::before { content: "“"; color: var(--accent); }
.pull-quote::after { content: "”"; color: var(--accent); }
.process-list { list-style: none; padding: 0; margin: 0; counter-reset: step; }
.process-list li { counter-increment: step; padding: 24px 0; border-bottom: 1px solid var(--rule); display: grid; grid-template-columns: 60px 1fr; gap: 16px; }
.process-list li::before { content: counter(step, decimal-leading-zero); font-family: var(--headline); font-size: 32px; color: var(--accent); }
.hours-list { font-family: var(--headline); font-size: 22px; line-height: 1.8; }
.hours-list .day { display: inline-block; min-width: 140px; color: var(--muted); font-style: italic; font-size: 17px; font-family: var(--body); }
@media (max-width: 800px) {
  .spread { grid-template-columns: 1fr; }
  .spread .lead, .spread .aside { grid-column: 1 / -1; padding-top: 0; }
  section { padding: 80px 0; }
}`,
  antiPatterns: [
    "Do not use any sans-serif font for body or headlines. Both stacks are serif.",
    "Do not use border-radius greater than 0.",
    "Do not use box-shadow. Section dividers use 2px solid var(--rule).",
    "Do not use gradient backgrounds.",
    "Do not produce a symmetric centered layout. Use the .spread asymmetric grid (7/4 columns with offset aside).",
    "Do not use icon-card grids. Use .process-list with numeric counters or .full-bleed-photo with figcaption.",
    "Do not use rounded filled buttons. Buttons are bordered with italic body text inside.",
    "Do not avoid italics; italics are part of the voice (used for asides, captions, accents).",
    "Do not produce a Tailwind-flavored aesthetic. This must read as printed-magazine-derived.",
  ],
  sectionTemplates: {
    hero: "spread-asymmetric-with-aside-italic",
    about: "spread-asymmetric-with-aside-italic",
    services: "process-list-numbered",
    menu: "process-list-numbered",
    reviews: "pull-quote-large-curly",
    gallery: "full-bleed-photo-with-italic-caption",
    map: "full-bleed-photo-with-italic-caption",
    hours: "hours-list-serif",
    contact: "spread-asymmetric-with-aside-italic",
    cta: "italic-statement-with-bordered-button",
    faq: "spread-asymmetric-with-aside-italic",
    instagram: "labeled-placeholder-block-italic",
  },
};
