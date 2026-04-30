import type { Brief, SourceData, StyleKitId } from "../../lib/engine/schemas.ts";

interface DemoSpec {
  kit: StyleKitId;
  brief: Brief;
  source: SourceData;
}

function source(client: SourceData["client"], placeName: string, address: string, phone: string, hours: string[]): SourceData {
  return {
    client,
    place: {
      name: placeName,
      formattedAddress: address,
      phone,
      reviews: [],
      openingHours: hours,
      types: [],
    },
    assets: { logos: [], images: [], brand: [] },
    fetchedAt: new Date().toISOString(),
  };
}

export const DEMOS: DemoSpec[] = [
  {
    kit: "warm-editorial",
    brief: {
      businessSummary: "Finnriver Farm & Cidery — a working farm cidery in Chimacum on the Olympic Peninsula, pressing estate-grown apples into bottle-conditioned ciders.",
      audience: ["taproom regulars within an hour", "Seattle weekenders", "cider trade buyers"],
      positioning: "Place-rooted cider made on a working farm, not in a warehouse.",
      proofPoints: [
        "Estate-grown heirloom apples pressed on-site",
        "Bottle-conditioned, low-intervention",
        "Open taproom on the orchard, year-round",
        "Featured in Edible Seattle, The Stranger",
      ],
      contentSections: ["hero", "about", "menu", "reviews", "hours", "contact"],
      voice: "Place-rooted, essayistic, confident in its specificity. Slow sentences with concrete nouns.",
      sourceWarnings: [],
    },
    source: source(
      {
        name: "Finnriver Farm & Cidery",
        location: "Chimacum, WA",
        businessType: "Farm cidery and taproom",
        tone: "warm, place-rooted, essayistic",
        sections: ["hero", "about", "menu", "reviews", "hours", "contact"],
        styleKit: "warm-editorial",
      },
      "Finnriver Farm & Cidery",
      "124 Center Rd, Chimacum, WA 98325",
      "(360) 732-4337",
      ["Mon Closed", "Tue Closed", "Wed 12–8pm", "Thu 12–8pm", "Fri 12–9pm", "Sat 11–9pm", "Sun 11–7pm"],
    ),
  },
  {
    kit: "modern-local",
    brief: {
      businessSummary: "Tideline Coffee Roasters — an independent specialty coffee roaster and cafe in Northwest Portland, sourcing single-origin beans direct from producers.",
      audience: ["specialty coffee drinkers", "neighborhood regulars", "wholesale cafes"],
      positioning: "Direct-trade single-origin coffee, roasted weekly in Northwest Portland.",
      proofPoints: [
        "Direct relationships with farms in Colombia, Ethiopia, Guatemala",
        "Roasted weekly, never sat",
        "Wholesale to 12 cafes across the city",
        "Cupping classes every Saturday",
      ],
      contentSections: ["hero", "about", "menu", "reviews", "hours", "contact"],
      voice: "Direct, modern, pragmatic. No coffee jargon. Confident without being precious.",
      sourceWarnings: [],
    },
    source: source(
      {
        name: "Tideline Coffee Roasters",
        location: "Portland, OR",
        businessType: "Specialty coffee roaster and cafe",
        tone: "modern, direct, unfussy",
        sections: ["hero", "about", "menu", "reviews", "hours", "contact"],
        styleKit: "modern-local",
      },
      "Tideline Coffee Roasters",
      "1422 NW 23rd Ave, Portland, OR 97210",
      "(503) 555-0142",
      ["Mon 7am–4pm", "Tue 7am–4pm", "Wed 7am–4pm", "Thu 7am–4pm", "Fri 7am–5pm", "Sat 8am–5pm", "Sun 8am–3pm"],
    ),
  },
  {
    kit: "craft-rustic",
    brief: {
      businessSummary: "Hudson Heritage Butchery — a whole-animal butcher shop in Hudson, NY, sourcing from regenerative farms in the Hudson Valley.",
      audience: ["home cooks who care about sourcing", "weekend visitors from NYC", "local chefs"],
      positioning: "Whole-animal butchery from a small handful of regenerative Hudson Valley farms.",
      proofPoints: [
        "All meat sourced from 4 named farms within 50 miles",
        "Whole-animal butchery — nothing wasted",
        "Dry-aged in-house, 21–60 days",
        "Wholesale to several area restaurants",
      ],
      contentSections: ["hero", "about", "menu", "reviews", "hours", "contact"],
      voice: "Process-focused, tactile, slow. Old-trade vocabulary. Patient.",
      sourceWarnings: [],
    },
    source: source(
      {
        name: "Hudson Heritage Butchery",
        location: "Hudson, NY",
        businessType: "Whole-animal butcher shop",
        tone: "craft, hand-made, patient",
        sections: ["hero", "about", "menu", "reviews", "hours", "contact"],
        styleKit: "craft-rustic",
      },
      "Hudson Heritage Butchery",
      "318 Warren St, Hudson, NY 12534",
      "(518) 555-0218",
      ["Mon Closed", "Tue 10am–6pm", "Wed 10am–6pm", "Thu 10am–6pm", "Fri 10am–7pm", "Sat 9am–7pm", "Sun 10am–5pm"],
    ),
  },
  {
    kit: "premium-minimal",
    brief: {
      businessSummary: "Studio Ouur — a small product design studio in Manhattan working with hospitality and consumer brands on identity, packaging, and digital.",
      audience: ["founders raising Series A", "hospitality groups", "fashion / beauty brands"],
      positioning: "A small studio with a single point of view, working closely with founders.",
      proofPoints: [
        "Five people. Two partners.",
        "Selected work for Aesop, Roman, Ace Hotel",
        "Identity, packaging, digital",
        "Average engagement: 12 weeks",
      ],
      contentSections: ["hero", "about", "services", "contact"],
      voice: "Restrained, confident, almost terse. No padding. Editorial whitespace.",
      sourceWarnings: [],
    },
    source: source(
      {
        name: "Studio Ouur",
        location: "New York, NY",
        businessType: "Product design studio",
        tone: "minimal, confident, restrained",
        sections: ["hero", "about", "services", "contact"],
        styleKit: "premium-minimal",
      },
      "Studio Ouur",
      "61 Greene St, New York, NY 10012",
      "(212) 555-0167",
      ["Mon 9am–6pm", "Tue 9am–6pm", "Wed 9am–6pm", "Thu 9am–6pm", "Fri 9am–6pm", "Sat Closed", "Sun Closed"],
    ),
  },
  {
    kit: "playful-friendly",
    brief: {
      businessSummary: "Honeycomb Ice Cream — a small-batch ice cream shop in West Asheville making seasonal flavors from regional dairy and local fruit.",
      audience: ["families with kids", "weekend tourists in Asheville", "ice-cream enthusiasts"],
      positioning: "Small-batch seasonal ice cream made from local dairy and whatever fruit is in season.",
      proofPoints: [
        "Made fresh every morning",
        "Rotating menu of 8 seasonal flavors",
        "Local dairy, local fruit",
        "Custom pints and cakes for special occasions",
      ],
      contentSections: ["hero", "about", "menu", "reviews", "hours", "contact"],
      voice: "Warm, charming, hand-written. A little playful. Inviting. Never twee.",
      sourceWarnings: [],
    },
    source: source(
      {
        name: "Honeycomb Ice Cream",
        location: "Asheville, NC",
        businessType: "Small-batch ice cream shop",
        tone: "playful, warm, inviting",
        sections: ["hero", "about", "menu", "reviews", "hours", "contact"],
        styleKit: "playful-friendly",
      },
      "Honeycomb Ice Cream",
      "697 Haywood Rd, Asheville, NC 28806",
      "(828) 555-0193",
      ["Mon 12–9pm", "Tue 12–9pm", "Wed 12–9pm", "Thu 12–9pm", "Fri 12–10pm", "Sat 11am–10pm", "Sun 11am–9pm"],
    ),
  },
  {
    kit: "bold-poster",
    brief: {
      businessSummary: "Static Records — an independent record store and small-room music venue in Hamtramck, Detroit, focused on punk, hardcore, and noise.",
      audience: ["record collectors", "Detroit/Hamtramck show-goers", "touring bands"],
      positioning: "Records by day, live shows by night. Punk, hardcore, noise.",
      proofPoints: [
        "10,000+ titles in stock, weighted toward punk and hardcore",
        "Live shows 3–4 nights a week, 100-cap room",
        "All-ages until 11pm",
        "Open every day except Mondays",
      ],
      contentSections: ["hero", "about", "menu", "reviews", "hours", "contact"],
      voice: "Declarative, all-caps energy, no filler. Statements not paragraphs.",
      sourceWarnings: [],
    },
    source: source(
      {
        name: "Static Records",
        location: "Hamtramck, MI",
        businessType: "Record store and music venue",
        tone: "bold, declarative, no-bullshit",
        sections: ["hero", "about", "menu", "reviews", "hours", "contact"],
        styleKit: "bold-poster",
      },
      "Static Records",
      "11529 Joseph Campau Ave, Hamtramck, MI 48212",
      "(313) 555-0241",
      ["Mon Closed", "Tue 12–8pm", "Wed 12–8pm", "Thu 12–10pm", "Fri 12–11pm", "Sat 11am–11pm", "Sun 12–8pm"],
    ),
  },
];
