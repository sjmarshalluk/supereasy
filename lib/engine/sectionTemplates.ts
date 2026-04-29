/**
 * Section template skeletons. Keyed by the template IDs declared in each style kit's
 * `sectionTemplates` map. These are shown to Claude during HTML generation so it
 * follows the kit's structure instead of inventing one (and regressing to defaults).
 *
 * Placeholders use {curlyBrace} tokens. Claude is instructed to replace them with
 * real content from the brief / concept plan and to keep the surrounding markup intact.
 */
export const sectionTemplates: Record<string, string> = {
  // ─── warm-editorial (editorial-vertical) ───────────────────────────────────────
  "editorial-header-with-hanging-caption": `<section class="hero">
  <div class="container hero-editorial">
    <div class="lead">
      <p class="eyebrow">{eyebrow}</p>
      <h1>{headline}</h1>
      <p>{intro}</p>
      <a href="{ctaHref}" class="button">{ctaText}</a>
    </div>
    <aside class="caption">
      <figure>
        <img src="../assets/{heroImage}" alt="{heroAlt}">
        <figcaption>{caption}</figcaption>
      </figure>
    </aside>
  </div>
</section>`,

  "two-column-asymmetric-7-5": `<section>
  <div class="container editorial-grid">
    <div>
      <p class="eyebrow">{eyebrow}</p>
      <h2>{headline}</h2>
      <p class="dropcap">{paragraph}</p>
    </div>
    <aside>
      <figure>
        <img src="../assets/{image}" alt="{alt}">
        <figcaption>{caption}</figcaption>
      </figure>
    </aside>
  </div>
</section>`,

  "pull-quote-with-attribution": `<section>
  <div class="container">
    <p class="eyebrow">{eyebrow}</p>
    <h2>{sectionTitle}</h2>
    {reviewBlocks}
  </div>
</section>
<!-- each reviewBlock: -->
<!-- <blockquote class="review-quote">{text}</blockquote>
     <p class="review-attribution">— {author}, Google · {relativeTime}</p> -->`,

  "full-bleed-photo-stack": `<section>
  <div class="container">
    <p class="eyebrow">{eyebrow}</p>
    <h2>{headline}</h2>
  </div>
  {photoFigures}
</section>
<!-- each photoFigure: <figure class="full-bleed"><img src="../assets/{file}" alt="{alt}"><figcaption>{caption}</figcaption></figure> -->`,

  "full-bleed-map-with-overlay-card": `<section>
  <div class="container">
    <p class="eyebrow">Visit</p>
    <h2>{headline}</h2>
  </div>
  <div class="map-wrap">
    <iframe src="{mapEmbedUrl}" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade" title="Map"></iframe>
    <div class="address-card">
      <h3>{businessName}</h3>
      <p>{addressLine1}<br>{addressLine2}</p>
      <p><a href="{googleMapsUri}">Open in Google Maps</a></p>
    </div>
  </div>
</section>`,

  "table-with-hairline-rules": `<section>
  <div class="container">
    <p class="eyebrow">Hours</p>
    <h2>{headline}</h2>
    <table class="hours-table">
      <tbody>
        {hourRows}
      </tbody>
    </table>
  </div>
</section>
<!-- each hourRow: <tr><td>{day}</td><td>{hours}</td></tr> -->`,

  "single-column-left-aligned-with-rule": `<section>
  <div class="container">
    <p class="eyebrow">Contact</p>
    <h2>{headline}</h2>
    <p>{intro}</p>
    <p><strong>{phoneLabel}</strong> <a href="tel:{phoneHref}">{phone}</a></p>
    <p><strong>{addressLabel}</strong> {address}</p>
    <p><a href="{ctaHref}" class="button">{ctaText}</a></p>
  </div>
</section>`,

  "editorial-callout-with-button": `<section>
  <div class="container">
    <h2>{headline}</h2>
    <p>{body}</p>
    <p><a href="{ctaHref}" class="button">{ctaText}</a></p>
  </div>
</section>`,

  "definition-list-hairline": `<section>
  <div class="container">
    <p class="eyebrow">FAQ</p>
    <h2>{headline}</h2>
    <dl>
      {faqRows}
    </dl>
  </div>
</section>
<!-- each faqRow: <dt>{question}</dt><dd>{answer}</dd> -->`,

  // ─── modern-local (split-sidebar) ──────────────────────────────────────────────
  "left-aligned-statement-with-double-cta": `<section class="hero">
  <p class="eyebrow">{eyebrow}</p>
  <h1>{headline}</h1>
  <p>{intro}</p>
  <p>
    <a href="{primaryCtaHref}" class="button">{primaryCtaText}</a>
    <a href="{secondaryCtaHref}" class="button secondary">{secondaryCtaText}</a>
  </p>
</section>`,

  "single-column-paragraph-with-eyebrow": `<section>
  <p class="eyebrow">{eyebrow}</p>
  <h2>{headline}</h2>
  <p>{paragraph}</p>
</section>`,

  "stacked-kv-rows": `<section>
  <p class="eyebrow">{eyebrow}</p>
  <h2>{headline}</h2>
  <dl>
    {kvRows}
  </dl>
</section>
<!-- each kvRow: <div class="kv-row"><dt>{key}</dt><dd>{value}</dd></div> -->`,

  "stacked-review-cards-with-stars": `<section>
  <p class="eyebrow">Reviews · {ratingNumber} on Google · {reviewCount}</p>
  <h2>{headline}</h2>
  {reviewCards}
  <p><a href="{googleMapsUri}">Read more on Google →</a></p>
</section>
<!-- each reviewCard: <div class="review-card">
  <div class="stars">{stars}</div>
  <blockquote>{text}</blockquote>
  <p class="cite">— {author}, {relativeTime}</p>
</div> -->`,

  "two-column-image-grid": `<section>
  <p class="eyebrow">{eyebrow}</p>
  <h2>{headline}</h2>
  <div style="display:grid; grid-template-columns:1fr 1fr; gap:24px;">
    {imageBlocks}
  </div>
</section>
<!-- each imageBlock: <figure><img src="../assets/{file}" alt="{alt}"></figure> -->`,

  "embedded-map-full-width": `<section>
  <p class="eyebrow">Find us</p>
  <h2>{headline}</h2>
  <p>{address}</p>
  <div class="map-wrap"><iframe src="{mapEmbedUrl}" loading="lazy" title="Map"></iframe></div>
  <p><a href="{googleMapsUri}">Open in Google Maps</a></p>
</section>`,

  "kv-rows-list": `<section>
  <p class="eyebrow">{eyebrow}</p>
  <h2>{headline}</h2>
  <dl>
    {kvRows}
  </dl>
</section>`,

  "single-line-statement-with-button": `<section>
  <h2>{headline}</h2>
  <p>{body}</p>
  <p><a href="{ctaHref}" class="button">{ctaText}</a></p>
</section>`,

  "stacked-disclosure": `<section>
  <p class="eyebrow">FAQ</p>
  <h2>{headline}</h2>
  {faqItems}
</section>
<!-- each faqItem: <details><summary>{question}</summary><p>{answer}</p></details> -->`,

  // ─── craft-rustic (magazine-spread) ────────────────────────────────────────────
  "spread-asymmetric-with-aside-italic": `<section>
  <div class="container spread">
    <div class="lead">
      <p class="eyebrow">{eyebrow}</p>
      <h2>{headline}</h2>
      <p>{paragraph}</p>
    </div>
    <aside class="aside">
      <p>{asideItalic}</p>
    </aside>
  </div>
</section>`,

  "process-list-numbered": `<section>
  <div class="container">
    <p class="eyebrow">{eyebrow}</p>
    <h2>{headline}</h2>
    <ol class="process-list">
      {steps}
    </ol>
  </div>
</section>
<!-- each step: <li><div></div><div><h3>{title}</h3><p>{description}</p></div></li> -->`,

  "pull-quote-large-curly": `<section>
  <div class="container">
    <p class="eyebrow">{ratingNumber} on Google · {reviewCount} reviews</p>
    {pullQuotes}
    <p><a href="{googleMapsUri}">Read more on Google</a></p>
  </div>
</section>
<!-- each pullQuote: <blockquote class="pull-quote">{text}</blockquote>
     <p><em>— {author}, {relativeTime}</em></p> -->`,

  "full-bleed-photo-with-italic-caption": `<figure class="full-bleed-photo">
  <img src="../assets/{image}" alt="{alt}">
  <figcaption>{caption}</figcaption>
</figure>`,

  "hours-list-serif": `<section>
  <div class="container">
    <p class="eyebrow">{eyebrow}</p>
    <h2>{headline}</h2>
    <div class="hours-list">
      {hourLines}
    </div>
  </div>
</section>
<!-- each hourLine: <div><span class="day">{day}</span> {hours}</div> -->`,

  "italic-statement-with-bordered-button": `<section>
  <div class="container">
    <h2><em>{headline}</em></h2>
    <p>{body}</p>
    <p><a href="{ctaHref}" class="button">{ctaText}</a></p>
  </div>
</section>`,

  "labeled-placeholder-block-italic": `<section>
  <div class="container spread">
    <div class="lead">
      <p class="eyebrow">{label}</p>
      <h2>{headline}</h2>
    </div>
    <aside class="aside">
      <p><em>{placeholderNote}</em></p>
      <p><a href="{href}" class="button">{ctaText}</a></p>
    </aside>
  </div>
</section>`,

  // ─── premium-minimal (asymmetric-grid) ─────────────────────────────────────────
  "huge-headline-col-1-7-with-tag-col-11-5": `<section class="hero">
  <div class="container grid16">
    <div class="col-11-5">
      <p class="tag"><span class="dot"></span>{tag}</p>
    </div>
    <div class="col-1-7" style="grid-row:2;">
      <h1>{headline}</h1>
    </div>
    <div class="col-11-5" style="grid-row:2; align-self:end;">
      <p>{caption}</p>
      <p><a href="{ctaHref}" class="button">{ctaText} →</a></p>
    </div>
  </div>
</section>`,

  "asymmetric-7-7-with-empty-gutter": `<section>
  <div class="container grid16">
    <div class="col-1-7">
      <p class="tag"><span class="dot"></span>{tag}</p>
      <h2>{headline}</h2>
    </div>
    <div class="col-9-7">
      <p>{paragraph}</p>
    </div>
  </div>
</section>`,

  "review-min-stack-col-9-7": `<section>
  <div class="container grid16">
    <div class="col-1-7">
      <p class="tag"><span class="dot"></span>Reviews</p>
      <div class="numeric-stat">{ratingNumber}<span class="label">{reviewCount} reviews on Google</span></div>
    </div>
    <div class="col-9-7">
      {reviewBlocks}
      <p style="margin-top:32px;"><a href="{googleMapsUri}" class="button">View all on Google</a></p>
    </div>
  </div>
</section>
<!-- each reviewBlock: <div class="review-min">
  <p class="quote">{text}</p>
  <p class="meta">{author} · {relativeTime}</p>
</div> -->`,

  "single-large-image-col-1-16-with-tag": `<section>
  <div class="container grid16">
    <div class="col-11-5">
      <p class="tag"><span class="dot"></span>{tag}</p>
    </div>
    <div class="col-1-16" style="grid-row:2;">
      <img src="../assets/{image}" alt="{alt}">
    </div>
  </div>
</section>`,

  "map-min-col-1-7-with-address-col-9-7": `<section>
  <div class="container grid16">
    <div class="col-1-7">
      <p class="tag"><span class="dot"></span>Find</p>
      <div class="map-min"><iframe src="{mapEmbedUrl}" loading="lazy" title="Map"></iframe></div>
    </div>
    <div class="col-9-7" style="align-self:end;">
      <h3>{businessName}</h3>
      <p>{address}</p>
      <p><a href="{googleMapsUri}" class="button">Open in Maps →</a></p>
    </div>
  </div>
</section>`,

  "hours-min-col-9-7": `<section>
  <div class="container grid16">
    <div class="col-1-7">
      <p class="tag"><span class="dot"></span>Hours</p>
    </div>
    <div class="col-9-7">
      <div class="hours-min">
        {hoursLines}
      </div>
    </div>
  </div>
</section>
<!-- each hoursLine: <div><span class="label">{day}</span><span>{hours}</span></div> -->`,

  "huge-statement-col-1-16-with-text-link": `<section>
  <div class="container grid16">
    <div class="col-1-16">
      <h2>{headline}</h2>
      <p style="margin-top:24px;"><a href="{ctaHref}" class="button">{ctaText} →</a></p>
    </div>
  </div>
</section>`,

  // ─── playful-friendly (centered-classical) ─────────────────────────────────────
  "centered-eyebrow-headline-paragraph-cta": `<section class="hero">
  <div class="container">
    <p class="eyebrow">{eyebrow}</p>
    <h1>{headline}</h1>
    <p>{intro}</p>
    <p><a href="{ctaHref}" class="button">{ctaText}</a></p>
  </div>
</section>`,

  "centered-paragraph-with-italic-eyebrow": `<section>
  <div class="container">
    <p class="eyebrow">{eyebrow}</p>
    <h2>{headline}</h2>
    <p>{paragraph}</p>
  </div>
</section>`,

  "centered-stacked-cards": `<section>
  <div class="container">
    <p class="eyebrow">{eyebrow}</p>
    <h2>{headline}</h2>
    {cards}
  </div>
</section>
<!-- each card: <div style="margin: 32px auto; max-width:520px;"><h3>{title}</h3><p>{body}</p></div> -->`,

  "menu-list-dotted": `<section>
  <div class="container">
    <p class="eyebrow">{eyebrow}</p>
    <h2>{headline}</h2>
    <ul class="menu-list">
      {menuItems}
    </ul>
  </div>
</section>
<!-- each menuItem: <li><span>{name}</span><span>{price}</span></li> -->`,

  "centered-italic-review-cards": `<section>
  <div class="container">
    <p class="eyebrow">★ {ratingNumber} on Google</p>
    <h2>{headline}</h2>
    {reviewCards}
    <p><a href="{googleMapsUri}">All {reviewCount} reviews</a></p>
  </div>
</section>
<!-- each reviewCard: <div class="review-card">
  <div class="stars">★★★★★</div>
  <p class="quote">{text}</p>
  <p class="cite">{author} · {relativeTime}</p>
</div> -->`,

  "full-bleed-photo-strip": `<div class="full-bleed-photo">
  <img src="../assets/{image}" alt="{alt}">
</div>`,

  "centered-map-frame-with-address": `<section>
  <div class="container">
    <p class="eyebrow">Come visit</p>
    <h2>{headline}</h2>
    <div class="map-frame"><iframe src="{mapEmbedUrl}" loading="lazy" title="Map"></iframe></div>
    <p class="address">{address}</p>
    <p><a href="{googleMapsUri}">Open in Google Maps</a></p>
  </div>
</section>`,

  "centered-hours-list": `<section>
  <div class="container">
    <p class="eyebrow">{eyebrow}</p>
    <h2>{headline}</h2>
    <div class="hours-list">
      {hourLines}
    </div>
  </div>
</section>
<!-- each hourLine: <div><span class="day">{day}</span><span class="time">{hours}</span></div> -->`,

  "centered-paragraph-with-button": `<section>
  <div class="container">
    <p class="eyebrow">{eyebrow}</p>
    <h2>{headline}</h2>
    <p>{paragraph}</p>
    <p><a href="{ctaHref}" class="button">{ctaText}</a></p>
  </div>
</section>`,

  "centered-italic-statement-with-button": `<section>
  <div class="container">
    <h2><em>{headline}</em></h2>
    <p>{body}</p>
    <p><a href="{ctaHref}" class="button">{ctaText}</a></p>
  </div>
</section>`,

  "centered-stacked-disclosure": `<section>
  <div class="container">
    <p class="eyebrow">{eyebrow}</p>
    <h2>{headline}</h2>
    {faqItems}
  </div>
</section>
<!-- each faqItem: <div style="max-width:520px; margin:24px auto;"><details><summary><strong>{question}</strong></summary><p>{answer}</p></details></div> -->`,

  "labeled-placeholder-block-centered": `<section>
  <div class="container">
    <p class="eyebrow">{label}</p>
    <h2>{headline}</h2>
    <p>{placeholderNote}</p>
    <p><a href="{href}" class="button">{ctaText}</a></p>
  </div>
</section>`,

  // ─── bold-poster (poster-blocks) ───────────────────────────────────────────────
  "poster-dark-with-meta-and-massive-headline": `<section class="poster dark">
  <div class="meta">
    <span>01 / Hero</span>
    <span>{businessName}</span>
    <span>{location}</span>
  </div>
  <div class="body">
    <h1>{headline}</h1>
    <p>{intro}</p>
    <p><a href="{ctaHref}" class="button">{ctaText}</a></p>
  </div>
</section>`,

  "poster-light-with-meta-and-paragraph": `<section class="poster light">
  <div class="meta">
    <span>02 / About</span>
    <span>{eyebrow}</span>
    <span></span>
  </div>
  <div class="body">
    <h2>{headline}</h2>
    <p>{paragraph}</p>
  </div>
</section>`,

  "poster-accent-with-numbered-list": `<section class="poster accent">
  <div class="meta">
    <span>{sectionNumber} / {label}</span>
    <span>{eyebrow}</span>
    <span></span>
  </div>
  <div class="body">
    <h2>{headline}</h2>
    {numberedItems}
  </div>
</section>
<!-- each numberedItem: <div class="hours-poster"><div class="row"><span>{name}</span><span>{detail}</span></div></div> -->`,

  "poster-light-with-review-poster-stack": `<section class="poster light">
  <div class="meta">
    <span>{sectionNumber} / Reviews</span>
    <span>{ratingNumber} on Google</span>
    <span>{reviewCount} reviews</span>
  </div>
  <div class="body">
    {reviewPosters}
    <p style="margin-top:48px;"><a href="{googleMapsUri}" class="button outline">All reviews →</a></p>
  </div>
</section>
<!-- each reviewPoster: <div class="review-poster">
  <p class="quote">{text}</p>
  <p class="cite">— {author} · {relativeTime}</p>
</div> -->`,

  "poster-image-full-bleed": `<section class="poster" style="padding:0; background:#000;">
  <img src="../assets/{image}" alt="{alt}" style="width:100%; height:auto; display:block;">
</section>`,

  "poster-dark-with-map-poster": `<section class="poster dark">
  <div class="meta">
    <span>{sectionNumber} / Visit</span>
    <span>{address}</span>
    <span><a href="{googleMapsUri}">Open in Maps</a></span>
  </div>
  <div class="body">
    <h2>{headline}</h2>
    <div class="map-poster"><iframe src="{mapEmbedUrl}" loading="lazy" title="Map"></iframe></div>
  </div>
</section>`,

  "poster-surface-with-hours-poster": `<section class="poster surface">
  <div class="meta">
    <span>{sectionNumber} / Hours</span>
    <span>{eyebrow}</span>
    <span></span>
  </div>
  <div class="body">
    <h2>{headline}</h2>
    <div class="hours-poster">
      {hourRows}
    </div>
  </div>
</section>
<!-- each hourRow: <div class="row"><span>{day}</span><span>{hours}</span></div> -->`,

  "poster-light-with-contact-monospace": `<section class="poster light">
  <div class="meta">
    <span>{sectionNumber} / Contact</span>
    <span>{phone}</span>
    <span>{email}</span>
  </div>
  <div class="body">
    <h2>{headline}</h2>
    <p>{body}</p>
    <p><a href="{ctaHref}" class="button">{ctaText}</a></p>
  </div>
</section>`,

  "poster-accent-with-massive-statement-and-button": `<section class="poster accent">
  <div class="meta">
    <span>{sectionNumber} / {label}</span>
    <span></span>
    <span></span>
  </div>
  <div class="body">
    <h2>{headline}</h2>
    <p style="margin-top:48px;"><a href="{ctaHref}" class="button outline">{ctaText} →</a></p>
  </div>
</section>`,

  "poster-light-with-stacked-uppercase-disclosure": `<section class="poster light">
  <div class="meta">
    <span>{sectionNumber} / FAQ</span>
    <span>{eyebrow}</span>
    <span></span>
  </div>
  <div class="body">
    <h2>{headline}</h2>
    {faqItems}
  </div>
</section>
<!-- each faqItem: <div class="review-poster"><p class="quote">{question}</p><p>{answer}</p></div> -->`,

  "labeled-placeholder-poster": `<section class="poster surface">
  <div class="meta">
    <span>{sectionNumber} / {label}</span>
    <span>{eyebrow}</span>
    <span></span>
  </div>
  <div class="body">
    <h2>{headline}</h2>
    <p>{placeholderNote}</p>
    <p><a href="{href}" class="button">{ctaText}</a></p>
  </div>
</section>`,

  // ─── shared placeholders ───────────────────────────────────────────────────────
  "labeled-placeholder-block": `<section>
  <div class="container">
    <p class="eyebrow">{label}</p>
    <h2>{headline}</h2>
    <p>{placeholderNote}</p>
    <p><a href="{href}" class="button">{ctaText}</a></p>
  </div>
</section>`,
};

export function getSectionTemplate(id: string): string | undefined {
  return sectionTemplates[id];
}
