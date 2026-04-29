import type { StyleKit } from "../schemas.ts";

export const warmEditorial: StyleKit = {
  id: "warm-editorial",
  label: "Warm Editorial",
  description:
    "A regional-magazine feel: image-led, spacious, hairline rules, drop caps, refined but rooted in place. Long vertical scroll, left-aligned headers with hanging captions.",
  layoutShape: "editorial-vertical",
  typography: {
    headlineStack: `"Tiempos Headline", "GT Sectra", "Canela", "Caslon", Georgia, serif`,
    bodyStack: `"Söhne", "Inter Tight", "Helvetica Neue", system-ui, sans-serif`,
    headlineWeight: 400,
    bodyWeight: 400,
    headlineLineHeight: 1.05,
    bodyLineHeight: 1.55,
    headlineLetterSpacing: "-0.02em",
    bodyLetterSpacing: "0",
    bodySize: "17px",
    scale: [13, 15, 17, 22, 30, 44, 64, 96],
    headlineCase: "normal",
  },
  palette: {
    bg: "#F4EFE6",
    ink: "#1B1A17",
    accent: "#7A3E1E",
    rule: "#1B1A17",
    muted: "#6E6A60",
    surface: "#EBE3D4",
  },
  gridSystem: { columns: 12, gutter: 24, maxWidth: 1180 },
  rhythm: { sectionGap: 120, blockGap: 32 },
  cssSkeleton: `:root {
  --bg: #F4EFE6;
  --ink: #1B1A17;
  --accent: #7A3E1E;
  --rule: #1B1A17;
  --muted: #6E6A60;
  --surface: #EBE3D4;
  --headline: "Tiempos Headline", "GT Sectra", "Canela", "Caslon", Georgia, serif;
  --body: "Söhne", "Inter Tight", "Helvetica Neue", system-ui, sans-serif;
  --maxw: 1180px;
  --gutter: 24px;
  --section-gap: 120px;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: var(--bg);
  color: var(--ink);
  font-family: var(--body);
  font-size: 17px;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3, h4 {
  font-family: var(--headline);
  font-weight: 400;
  line-height: 1.05;
  letter-spacing: -0.02em;
  margin: 0 0 0.5em;
}
h1 { font-size: clamp(44px, 6vw, 96px); }
h2 { font-size: clamp(30px, 3.6vw, 56px); }
h3 { font-size: 22px; letter-spacing: -0.01em; }
p { margin: 0 0 1.2em; max-width: 60ch; }
a { color: var(--ink); text-decoration: underline; text-underline-offset: 3px; }
img, figure { display: block; max-width: 100%; height: auto; border-radius: 0; margin: 0; }
.container { max-width: var(--maxw); margin: 0 auto; padding: 0 var(--gutter); }
.full-bleed { width: 100%; }
section { padding: var(--section-gap) 0; }
section + section { border-top: 1px solid var(--rule); }
.eyebrow { font-family: var(--body); font-size: 12px; text-transform: uppercase; letter-spacing: 0.18em; color: var(--muted); margin-bottom: 24px; }
.button {
  display: inline-block;
  border: 1px solid currentColor;
  border-radius: 0;
  padding: 14px 22px;
  font-family: var(--body);
  font-size: 14px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-decoration: none;
  color: var(--ink);
  background: transparent;
}
.button:hover { background: var(--ink); color: var(--bg); }
.dropcap::first-letter { font-family: var(--headline); font-size: 5em; line-height: 0.85; float: left; padding: 0.05em 0.12em 0 0; color: var(--accent); }
figcaption { font-size: 13px; color: var(--muted); margin-top: 8px; max-width: 50ch; }
.editorial-grid { display: grid; grid-template-columns: 7fr 5fr; gap: 64px; align-items: start; }
.hero-editorial { display: grid; grid-template-columns: 8fr 4fr; gap: 64px; align-items: end; }
.hero-editorial .caption { font-size: 14px; color: var(--muted); border-left: 1px solid var(--rule); padding-left: 16px; }
.review-quote { font-family: var(--headline); font-size: 28px; line-height: 1.25; letter-spacing: -0.01em; max-width: 22ch; }
.review-attribution { font-size: 13px; color: var(--muted); margin-top: 16px; letter-spacing: 0.08em; text-transform: uppercase; }
.hours-table { width: 100%; max-width: 520px; border-collapse: collapse; }
.hours-table td { padding: 12px 0; border-bottom: 1px solid var(--rule); font-size: 16px; }
.hours-table td:last-child { text-align: right; color: var(--muted); }
.map-wrap { position: relative; }
.map-wrap iframe { width: 100%; height: 480px; border: 0; display: block; filter: grayscale(0.2) contrast(0.95); }
.address-card { position: absolute; left: 32px; bottom: 32px; background: var(--bg); padding: 24px 28px; border: 1px solid var(--rule); max-width: 320px; }
@media (max-width: 720px) {
  .editorial-grid, .hero-editorial { grid-template-columns: 1fr; gap: 32px; }
  section { padding: 64px 0; }
  .address-card { position: static; margin-top: 16px; max-width: none; }
}`,
  antiPatterns: [
    "Do not use Inter or system-ui for headlines. Headlines must use the serif headline stack.",
    "Do not use border-radius greater than 0 on any element.",
    "Do not use box-shadow. Use 1px hairline rules in --rule for separation.",
    "Do not use linear-gradient or radial-gradient backgrounds anywhere.",
    "Do not center the hero. Hero is left-aligned, with a hanging caption in the right column.",
    "Do not use a 3-column feature grid with icons. Use a 2-column 7/5 asymmetric block, or a single editorial flow with a drop cap.",
    "Do not use solid-fill rounded buttons. CTAs are bordered rectangles with uppercase tracked text, or text links with underline.",
    "Do not invent stock-photography aesthetics. Treat images as editorial photography with figcaptions.",
    "Do not use emoji or icon-font glyphs.",
  ],
  sectionTemplates: {
    hero: "editorial-header-with-hanging-caption",
    about: "two-column-asymmetric-7-5",
    services: "two-column-asymmetric-7-5",
    reviews: "pull-quote-with-attribution",
    gallery: "full-bleed-photo-stack",
    map: "full-bleed-map-with-overlay-card",
    hours: "table-with-hairline-rules",
    contact: "single-column-left-aligned-with-rule",
    cta: "editorial-callout-with-button",
    faq: "definition-list-hairline",
    instagram: "labeled-placeholder-block",
    menu: "labeled-placeholder-block",
  },
};
