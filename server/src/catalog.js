export const COUPONS = {
  DREAM20: { code: "DREAM20", discountPercent: 20, label: "20% Launch Studio Discount" },
  FLOW10: { code: "FLOW10", discountPercent: 10, label: "10% Creator Discount" },
};

export const CATALOG = [
  {
    id: "flow-cinema-vault-v3",
    slug: "google-flow-cinema-vault-v3",
    type: "prompt-pack",
    badge: "Bestseller · Google Flow & Veo 3",
    title: "Google Flow Cinema Prompt Vault (120+ Shot Blueprints)",
    subtitle: "Camera-blocked, multi-shot Google Flow & Veo prompts engineered for film-grade motion, character consistency, and zero plastic AI look.",
    priceInr: 1499,
    originalPriceInr: 2999,
    rating: 4.9,
    students: 1420,
    format: "Interactive Prompt Vault + PDF Reference",
    accent: "from-amber-400 via-orange-500 to-rose-500",
    previewPrompt:
      "35mm anamorphic medium tracking shot, rain-slicked Tokyo alley at 02:14 AM, lone cyber-courier in matte waxed trench coat, tungsten sodium backlight piercing drifting mist, slow dolly push-in 40mm Panavision C-Series, subtle halation, 24fps film cadence --no morphing, --no glossy skin",
    highlights: [
      "120+ modular Google Flow shot templates across Sci-Fi, Brand Ads, Neo-Noir & Product CGI",
      "Exact Lens, Focal Length, Dolly/Crane & Lighting blocks calibrated for Google Flow + Veo",
      "Character Seed & Reference-Frame Continuity system for multi-scene films",
      "Negative-constraint guardrails eliminating flicker, warped hands, and plastic skin",
    ],
    unlockedPrompts: [
      {
        title: "01 · Anamorphic Cyber-Noir Dolly Push",
        lens: "40mm Panavision C-Series · 24fps · 2.39:1",
        prompt:
          "35mm anamorphic medium tracking shot, rain-slicked basalt street at 02:14 AM, lone courier in matte charcoal waxed trench coat holding a glowing brass lantern, cool cyan neon bounce from wet asphalt vs warm sodium rim light, slow 15-degree dolly push-in, atmospheric rain streaks, natural film grain, subtle optical halation.",
        flowNotes: "Use 2 reference frames in Google Flow Ingredients; set camera motion to Slow Push In; lock lighting keyword 'sodium rim light' across all cuts.",
      },
      {
        title: "02 · Luxury Watch Macro CGI Orbit",
        lens: "100mm Macro Probe · 60fps -> 24fps",
        prompt:
          "Studio macro product cinematography of a brushed titanium tourbillon watch suspended inside dark obsidian water droplets, pinpoint volumetric top-spot light grazing sapphire crystal facets, micro-caustics refracting across black slate, ultra-smooth 90-degree orbital arc, razor-sharp focus pull from crown to escapement.",
        flowNotes: "Pair with a clean transparent studio reference still in Google Flow Frames-to-Video; keep motion speed conservative to preserve dial numerals.",
      },
      {
        title: "03 · Desert Monolith Aerial Crane Reveal",
        lens: "24mm Wide Prime · Golden Hour",
        prompt:
          "Sweeping helicopter crane ascent starting low over wind-carved crimson sand dunes, rising behind a lone explorer in dusty linen robes toward a colossal matte-black floating geometric monolith casting a kilometer-long shadow at dusk, warm amber horizon haze, Hans Zimmer scale atmosphere, steady gyroscopic horizon.",
        flowNotes: "Ideal opening shot in Flow Scenebuilder; extend clip using 'Jump To' with reverse crane pull-back for Shot 02.",
      },
      {
        title: "04 · Commercial Perfume Liquid Explosion",
        lens: "85mm Phantom High-Speed · 120fps",
        prompt:
          "Ultra-high-speed commercial studio shot, amber glass fragrance bottle emerging cleanly from an explosive crown of molten gold liquid and fine mist particles against a pitch-black cyclorama, crisp rim specular highlights, slow-motion fluid ribbons suspended mid-air, luxury editorial color grade.",
        flowNotes: "Feed front-label product PNG as Start Frame in Google Flow; describe only fluid and lighting motion, never alter bottle typography.",
      },
    ],
  },
  {
    id: "google-flow-director-bible-pdf",
    slug: "google-flow-director-bible-pdf",
    type: "pdf",
    badge: "94-Page Digital PDF",
    title: "The Google Flow & AI Cinematography Bible (2026 Edition)",
    subtitle: "Complete downloadable PDF playbook covering Scenebuilder, Ingredients-to-Video, camera grammar, lighting physics, and color pipelines.",
    priceInr: 799,
    originalPriceInr: 1599,
    rating: 4.9,
    students: 2150,
    format: "DRM-Free Searchable PDF (94 Pages + Cheat Sheets)",
    accent: "from-sky-400 via-cyan-400 to-indigo-500",
    previewPrompt:
      "Chapter 04 Blueprint: [Shot Size] + [Lens & Sensor] + [Subject Silhouette & Wardrobe] + [Key/Fill Lighting Ratio] + [Camera Vector] + [Atmospheric Medium] + [Color Grade].",
    highlights: [
      "94-page structured PDF manual with visual lighting & lens comparison matrices",
      "Google Flow Scenebuilder workflow: chaining 8-second cuts into cohesive 3-minute short films",
      "Consistent Character & Wardrobe locking formula using 3-angle reference sheets",
      "Audio & SFX timing checklist for dialogue, foley, and DaVinci Resolve finishing",
    ],
    unlockedPrompts: [
      {
        title: "PDF Playbook · Master 7-Layer Prompt Formula",
        lens: "Universal Google Flow / Veo 3 Blueprint",
        prompt:
          "[1. Shot Scale & Framing] + [2. Lens & Aspect] + [3. Subject Action & Micro-Expression] + [4. Lighting Geometry (Key/Rim/Practical)] + [5. Atmosphere & Texture] + [6. Camera Trajectory] + [7. Film Stock & Restraint]. Never stack conflicting adjectives; anchor every cut to one primary light source.",
        flowNotes: "Full 94-page handbook included in your downloadable PDF package below.",
      },
    ],
  },
  {
    id: "dreamcgi-masterclass-cohort",
    slug: "dreamcgi-ai-filmmaking-masterclass",
    type: "course",
    badge: "Flagship Academy · 18 Modules",
    title: "AI Filmmaking & Commercial CGI Studio Masterclass",
    subtitle: "Learn end-to-end AI cinema production from scratch: script breakdown, Google Flow pipelines, Morphic-style frame compositing, and client pitching.",
    priceInr: 3999,
    originalPriceInr: 7999,
    rating: 5.0,
    students: 680,
    format: "18 HD Video Modules + Project Files + Lifetime Updates",
    accent: "from-violet-400 via-fuchsia-400 to-amber-300",
    previewPrompt:
      "Module 07 Live Breakdown: Turning a 1-page brand brief into a 45-second ₹1.5L commercial pitch reel using Google Flow Scenebuilder + Resolve ACEScct.",
    highlights: [
      "18 step-by-step studio lessons (beginner to commercial AI director level)",
      "Real client ad breakdown: automotive, luxury watch, SaaS launch film & sci-fi trailer",
      "Includes Google Flow Cinema Prompt Vault + Director Bible PDF free inside",
      "Pricing, licensing, and client delivery templates for Indian & global brands",
    ],
    unlockedPrompts: [
      {
        title: "Module 01–18 · Complete Studio Curriculum & Access Key",
        lens: "Dream CGI Academy Portal",
        prompt:
          "Curriculum Track: (1) Visual Grammar & 180-Degree Rule -> (2) Character Sheet Engineering -> (3) Google Flow Ingredients & Frames-to-Video -> (4) Scenebuilder Jump-Cut & Extend Continuity -> (5) Volumetric Lighting & Camera Physics -> (6) DaVinci Resolve Halation, Grain & Sound Sync -> (7) Client Pricing & Delivery.",
        flowNotes: "Download the included Studio Workbook PDF below for module checklists, assignment briefs, and starter prompts.",
      },
    ],
  },
  {
    id: "flow-ads-commercial-pack",
    slug: "google-flow-commercial-ads-pack",
    type: "prompt-pack",
    badge: "Agency Pack · 60 Prompts",
    title: "High-Ticket Brand & Product Commercials for Google Flow",
    subtitle: "Ready-to-shoot prompts for skincare, sneakers, tech hardware, luxury beverages, and automotive hero spots.",
    priceInr: 999,
    originalPriceInr: 1999,
    rating: 4.8,
    students: 890,
    format: "60 Commercial Prompts + Shot List PDF",
    accent: "from-emerald-400 via-teal-400 to-cyan-500",
    previewPrompt:
      "120fps tabletop motion-control whip pan across matte ceramic earbuds resting on travertine stone, warm morning window gobo shadows, subtle dust motes...",
    highlights: [
      "60 agency-tested prompts built specifically for commercial product reveals",
      "Exact tabletop motion-control & phantom high-speed camera directives",
      "Product-label preservation tips using Google Flow Start/End frame anchors",
    ],
    unlockedPrompts: [
      {
        title: "Commercial 01 · Travertine Tech Hardware Reveal",
        lens: "65mm Macro · Soft Window Gobo",
        prompt:
          "Slow precision motorized slider reveal across raw beige travertine stone, matte anodized obsidian earbuds resting beside warm architectural sunlight streaks cast through linen blinds, shallow depth of field, tactile micro-texture, natural commercial film look.",
        flowNotes: "Anchor product hero photo as Start Frame; keep camera movement linear (no orbit) to protect logo edges.",
      },
      {
        title: "Commercial 02 · Athletic Sneaker Wet-Track Sprint",
        lens: "18mm Low-Angle Dynamic · 48fps",
        prompt:
          "Ultra-low ground-level tracking shot skimming millimeters above a wet midnight running track, carbon-plated neon-accented running shoe splashing backlit water droplets in crisp slow motion, stadium floodlights flaring softly in deep mist.",
        flowNotes: "Pair with side-profile shoe still; combine with rhythmic percussive foley cut.",
      },
    ],
  },
  {
    id: "lighting-luts-pdf-manual",
    slug: "cinematic-lighting-color-pdf",
    type: "pdf",
    badge: "48-Page Visual Guide PDF",
    title: "Volumetric Lighting & Color Psychology for AI Directors",
    subtitle: "Master motivated lighting, split-toning, Kodak 2383 look emulation, and optical lens imperfections in your prompts.",
    priceInr: 499,
    originalPriceInr: 999,
    rating: 4.9,
    students: 1120,
    format: "Downloadable Illustrated PDF (48 Pages)",
    accent: "from-rose-400 via-pink-500 to-purple-500",
    previewPrompt:
      "Lighting Recipe — Chiaroscuro Studio Portrait: Single 4x4 diffused overhead softbox, negative fill camera-left, 3200K warm practical kicker behind shoulder...",
    highlights: [
      "32 named lighting setups translated directly into Google Flow prompt phrasing",
      "Film stock & lens recipe cheat sheet (Cooke S4, Panavision C-Series, 16mm Vision3)",
      "How to fix flat AI midtones and synthetic saturation before post-production",
    ],
    unlockedPrompts: [
      {
        title: "Lighting Bible · Motivated Teal & Amber Night Exterior",
        lens: "Cooke S4 32mm · T2.0",
        prompt:
          "Intimate two-shot inside a rain-beaded vintage sedan at night, warm 2700K dashboard glow illuminating faces from below while cool 5600K rain-soaked streetlamps streak across rear glass, soft halation, rich shadow roll-off.",
        flowNotes: "Download the full 48-page PDF below for all 32 lighting recipes.",
      },
    ],
  },
  {
    id: "starter-flow-blueprint-free",
    slug: "free-google-flow-starter-pdf",
    type: "pdf",
    badge: "Free Starter Kit",
    title: "Google Flow Quickstart & 10 Signature Cinema Prompts",
    subtitle: "Try Dream CGI free: instant downloadable PDF quickstart + 10 production-ready Google Flow prompts with camera blocking notes.",
    priceInr: 0,
    originalPriceInr: 499,
    rating: 4.9,
    students: 5400,
    format: "Instant Free PDF + 10 Unlocked Prompts",
    accent: "from-zinc-200 via-zinc-400 to-zinc-200",
    previewPrompt:
      "24mm wide establishing shot, brutalist concrete cliffside studio overlooking stormy North Sea at blue hour, warm interior firelight spilling onto wet glass...",
    highlights: [
      "100% free instant download — test our PDF quality & Google Flow prompt structure first",
      "10 copy-paste Google Flow prompts with lens, motion, and continuity annotations",
      "Quickstart checklist for framing, pacing, and avoiding AI motion artifacts",
    ],
    unlockedPrompts: [
      {
        title: "Free Sample 01 · Brutalist Cliffside Sanctuary",
        lens: "24mm Wide Prime · Blue Hour",
        prompt:
          "24mm wide establishing shot of a minimalist brutalist concrete cliffside studio cantilevered above crashing North Sea waves at deep blue hour, warm 2700K amber hearth light glowing behind floor-to-ceiling wet glass, drifting sea spray, slow aerial drift.",
        flowNotes: "Free starter prompt — paste directly into Google Flow Text-to-Video or pair with a cliffside sketch.",
      },
      {
        title: "Free Sample 02 · Rain-Drenched Samurai Silhouette",
        lens: "50mm Anamorphic · Backlit",
        prompt:
          "50mm anamorphic medium shot, silhouette of a lone traveler standing beneath paper lanterns in heavy bamboo forest rain, sharp rim light separating rain droplets in mid-air, subtle breath vapor in cool night air, slow push-in.",
        flowNotes: "Works reliably with Google Flow Slow Zoom / Push In camera presets.",
      },
    ],
  },
];

export function getPublicCatalog() {
  return CATALOG.map(({ unlockedPrompts, ...publicItem }) => ({
    ...publicItem,
    unlockedPromptCount: unlockedPrompts.length,
  }));
}

export function getCatalogItem(id) {
  return CATALOG.find((item) => item.id === id);
}
