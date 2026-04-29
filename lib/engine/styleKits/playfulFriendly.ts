import type { StyleKit } from "../schemas.ts";

export const playfulFriendly: StyleKit = {
  id: "playful-friendly",
  label: "Playful Friendly",
  description:
    "Warm, charming, community-feeling. Centered classical layout with generous spacing, rounded humanist display type, and a soft palette that's playful without being saccharine. Like a small bakery's hand-printed card, scaled to web.",
  layoutShape: "centered-classical",
  typography: {
    headlineStack: `"Recoleta", "Domaine Display", "GT Sectra", "Cooper", Georgia, serif`,
    bodyStack: `"Söhne", "GT America", "Inter Tight", "Helvetica Neue", sans-serif`,
    headlineWeight: 500,
    bodyWeight: 400,
    headlineLineHeight: 1.0,
    bodyLineHeight: 1.6,
    headlineLetterSpacing: "-0.015em",
    bodyLetterSpacing: "0",
    bodySize: "17px",
    scale: [13, 15, 17, 20, 26, 36, 56, 84],
    headlineCase: "normal",
  },
  palette: {
    bg: "#FBEFCF",
    ink: "#2A1E14",
    accent: "#D24A2D",
    rule: "#2A1E14",
    muted: "#7C6857",
    surface: "#9CC2B6",
  },
  gridSystem: { columns: 12, gutter: 24, maxWidth: 920 },
  rhythm: { sectionGap: 100, blockGap: 28 },
  cssSkeleton: `:root {
  --bg: #FBEFCF;
  --ink: #2A1E14;
  --accent: #D24A2D;
  --rule: #2A1E14;
  --muted: #7C6857;
  --surface: #9CC2B6;
  --headline: "Recoleta", "Domaine Display", "GT Sectra", "Cooper", Georgia, serif;
  --body: "Söhne", "GT America", "Inter Tight", "Helvetica Neue", sans-serif;
  --maxw: 920px;
  --gutter: 24px;
  --section-gap: 100px;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: var(--bg);
  color: var(--ink);
  font-family: var(--body);
  font-size: 17px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  text-align: center;
}
h1, h2, h3 { font-family: var(--headline); font-weight: 500; line-height: 1.0; letter-spacing: -0.015em; margin: 0 0 0.4em; }
h1 { font-size: clamp(44px, 7vw, 84px); }
h2 { font-size: clamp(28px, 4vw, 48px); }
h3 { font-size: 22px; }
p { margin: 0 auto 1.2em; max-width: 52ch; }
a { color: var(--accent); text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
img { display: block; max-width: 100%; height: auto; margin: 0 auto; border-radius: 0; }
.container { max-width: var(--maxw); margin: 0 auto; padding: 0 var(--gutter); }
section { padding: var(--section-gap) 0; position: relative; }
section + section::before {
  content: "";
  display: block;
  width: 60px;
  height: 1px;
  background: var(--rule);
  margin: 0 auto calc(var(--section-gap) - 12px);
}
.eyebrow { font-family: var(--headline); font-style: italic; font-weight: 500; font-size: 18px; color: var(--accent); margin-bottom: 16px; }
.button {
  display: inline-block;
  background: var(--accent);
  color: var(--bg);
  border: 0;
  border-radius: 0;
  padding: 16px 32px;
  font-family: var(--headline);
  font-weight: 500;
  font-size: 18px;
  text-decoration: none;
  letter-spacing: 0.01em;
}
.button:hover { background: var(--ink); }
.button.outline { background: transparent; color: var(--ink); border: 1.5px solid var(--ink); }
.review-card { padding: 24px 0; max-width: 560px; margin: 0 auto; }
.review-card .quote { font-family: var(--headline); font-style: italic; font-size: 24px; line-height: 1.3; margin: 0 0 12px; }
.review-card .stars { color: var(--accent); letter-spacing: 0.2em; }
.review-card .cite { font-size: 13px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.14em; }
.menu-list { list-style: none; padding: 0; margin: 0 auto; max-width: 560px; text-align: center; }
.menu-list li { padding: 14px 0; border-bottom: 1px dotted var(--rule); display: flex; justify-content: space-between; gap: 24px; font-family: var(--headline); font-size: 20px; }
.hours-list { display: inline-block; text-align: left; font-family: var(--headline); font-size: 20px; line-height: 1.7; }
.hours-list .day { display: inline-block; min-width: 140px; }
.hours-list .time { color: var(--muted); }
.map-frame { aspect-ratio: 5 / 3; width: 100%; max-width: 720px; margin: 0 auto; border: 2px solid var(--rule); }
.map-frame iframe { width: 100%; height: 100%; border: 0; display: block; }
.address { font-family: var(--headline); font-size: 22px; margin-top: 16px; }
.full-bleed-photo { width: 100vw; margin-left: calc(50% - 50vw); }
.full-bleed-photo img { width: 100%; height: clamp(280px, 50vh, 520px); object-fit: cover; }
@media (max-width: 600px) {
  section { padding: 64px 0; }
}`,
  antiPatterns: [
    "Do not use Inter or generic system-ui for headlines. Headlines must use a rounded humanist display serif (Recoleta, Domaine Display, Cooper, GT Sectra).",
    "Do not use border-radius greater than 0. Buttons and images are square.",
    "Do not use box-shadow. Section dividers are a small centered hairline (60px wide).",
    "Do not use gradients.",
    "Do not break the centered layout. All content is centered, single column, with max-width 920px.",
    "Do not use cute illustrations or emoji as ornament. Charm comes from the typography (italic display) and warm palette, not stickers.",
    "Do not use a 3-up icon grid. Sections are stacked single-column with centered content and dotted dividers in menus.",
    "Do not use neon or saturated SaaS colors. Palette is butter / ink / terracotta / sage.",
    "Do not use the secondary surface (.surface, sage green) for backgrounds; reserve it for occasional accent blocks like .map-frame border.",
  ],
  sectionTemplates: {
    hero: "centered-eyebrow-headline-paragraph-cta",
    about: "centered-paragraph-with-italic-eyebrow",
    services: "centered-stacked-cards",
    menu: "menu-list-dotted",
    reviews: "centered-italic-review-cards",
    gallery: "full-bleed-photo-strip",
    map: "centered-map-frame-with-address",
    hours: "centered-hours-list",
    contact: "centered-paragraph-with-button",
    cta: "centered-italic-statement-with-button",
    faq: "centered-stacked-disclosure",
    instagram: "labeled-placeholder-block-centered",
  },
};
