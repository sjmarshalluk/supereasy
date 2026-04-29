import type { StyleKit } from "../schemas.ts";

export const modernLocal: StyleKit = {
  id: "modern-local",
  label: "Modern Local Business",
  description:
    "Trustworthy and practical. A fixed left sidebar holds logo, nav, address and hours; the main column scrolls with structured content. Conversion-forward, but not SaaS-flavored.",
  layoutShape: "split-sidebar",
  typography: {
    headlineStack: `"IBM Plex Sans", "Söhne Breit", "Neue Haas Grotesk", "Helvetica Neue", sans-serif`,
    bodyStack: `"IBM Plex Sans", "Söhne", "Neue Haas Grotesk", "Helvetica Neue", sans-serif`,
    headlineWeight: 600,
    bodyWeight: 400,
    headlineLineHeight: 1.1,
    bodyLineHeight: 1.6,
    headlineLetterSpacing: "-0.015em",
    bodyLetterSpacing: "0",
    bodySize: "16px",
    scale: [13, 14, 16, 18, 24, 32, 44, 64],
    headlineCase: "normal",
  },
  palette: {
    bg: "#FAF8F4",
    ink: "#1A1F2A",
    accent: "#B5481F",
    rule: "#D9D3C7",
    muted: "#5C6370",
    surface: "#FFFFFF",
  },
  gridSystem: { columns: 12, gutter: 32, maxWidth: 1280 },
  rhythm: { sectionGap: 96, blockGap: 28 },
  cssSkeleton: `:root {
  --bg: #FAF8F4;
  --ink: #1A1F2A;
  --accent: #B5481F;
  --rule: #D9D3C7;
  --muted: #5C6370;
  --surface: #FFFFFF;
  --headline: "IBM Plex Sans", "Söhne Breit", "Neue Haas Grotesk", "Helvetica Neue", sans-serif;
  --body: "IBM Plex Sans", "Söhne", "Neue Haas Grotesk", "Helvetica Neue", sans-serif;
  --sidebar-w: 320px;
  --section-gap: 96px;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: var(--bg);
  color: var(--ink);
  font-family: var(--body);
  font-size: 16px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
.layout { display: grid; grid-template-columns: var(--sidebar-w) 1fr; min-height: 100vh; }
.sidebar {
  position: sticky; top: 0;
  height: 100vh;
  padding: 40px 32px;
  border-right: 1px solid var(--rule);
  background: var(--bg);
  display: flex; flex-direction: column; justify-content: space-between;
}
.sidebar .brandmark { font-family: var(--headline); font-weight: 600; font-size: 22px; letter-spacing: -0.01em; }
.sidebar nav { margin-top: 40px; display: flex; flex-direction: column; gap: 14px; }
.sidebar nav a { color: var(--ink); text-decoration: none; font-size: 15px; padding-bottom: 4px; border-bottom: 1px solid transparent; }
.sidebar nav a:hover { border-bottom-color: var(--ink); }
.sidebar .meta { font-size: 13px; color: var(--muted); line-height: 1.55; }
.sidebar .meta a { color: var(--ink); text-decoration: none; border-bottom: 1px solid var(--rule); }
.main { padding: 80px 56px; max-width: 920px; }
h1, h2, h3 { font-family: var(--headline); font-weight: 600; line-height: 1.1; letter-spacing: -0.015em; margin: 0 0 0.5em; }
h1 { font-size: clamp(40px, 4.5vw, 64px); }
h2 { font-size: clamp(26px, 2.6vw, 36px); }
h3 { font-size: 20px; }
p { margin: 0 0 1em; max-width: 64ch; color: var(--ink); }
a { color: var(--accent); text-decoration: underline; text-underline-offset: 3px; }
img { display: block; max-width: 100%; height: auto; border-radius: 0; }
section { padding: 0 0 var(--section-gap); }
section + section { padding-top: var(--section-gap); border-top: 1px solid var(--rule); }
.eyebrow { font-size: 12px; text-transform: uppercase; letter-spacing: 0.16em; color: var(--accent); margin-bottom: 16px; font-weight: 500; }
.button {
  display: inline-block;
  background: var(--ink);
  color: var(--bg);
  border: 0;
  border-radius: 2px;
  padding: 14px 22px;
  font-family: var(--body);
  font-size: 15px;
  font-weight: 500;
  text-decoration: none;
}
.button:hover { background: var(--accent); color: var(--bg); }
.button.secondary { background: transparent; color: var(--ink); border: 1px solid var(--ink); }
.kv-row { display: grid; grid-template-columns: 180px 1fr; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--rule); }
.kv-row dt { color: var(--muted); font-size: 14px; }
.kv-row dd { margin: 0; }
.review-card { padding: 24px 0; border-bottom: 1px solid var(--rule); }
.review-card .stars { color: var(--accent); font-size: 14px; letter-spacing: 0.1em; }
.review-card blockquote { margin: 12px 0 8px; font-size: 17px; line-height: 1.5; }
.review-card .cite { font-size: 13px; color: var(--muted); }
.map-wrap iframe { width: 100%; height: 420px; border: 0; display: block; }
@media (max-width: 900px) {
  .layout { grid-template-columns: 1fr; }
  .sidebar { position: static; height: auto; border-right: 0; border-bottom: 1px solid var(--rule); }
  .main { padding: 48px 24px; }
}`,
  antiPatterns: [
    "Do not use Inter. Use IBM Plex Sans or another humanist grotesque.",
    "Do not use border-radius greater than 2px anywhere.",
    "Do not use box-shadow on cards. Use 1px var(--rule) borders.",
    "Do not use gradient backgrounds (linear-gradient, radial-gradient).",
    "Do not center main content. Content lives in the right column with a left-aligned reading rhythm.",
    "Do not use a 3-up icon-card grid. Use stacked .review-card blocks or a .kv-row description list.",
    "Do not use generic SaaS purple/indigo. The single accent is var(--accent) (warm orange).",
    "Do not place the logo in a top header bar. The brandmark is in the sidebar.",
    "Do not use emoji as visual ornament. Stars in reviews use ★ characters.",
  ],
  sectionTemplates: {
    hero: "left-aligned-statement-with-double-cta",
    about: "single-column-paragraph-with-eyebrow",
    services: "stacked-kv-rows",
    reviews: "stacked-review-cards-with-stars",
    gallery: "two-column-image-grid",
    map: "embedded-map-full-width",
    hours: "kv-rows-list",
    contact: "kv-rows-list",
    cta: "single-line-statement-with-button",
    faq: "stacked-disclosure",
    instagram: "labeled-placeholder-block",
    menu: "stacked-kv-rows",
  },
};
