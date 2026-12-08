export const COUPONS = {
  DREAM20: { code: "DREAM20", discountPercent: 20, label: "20% Launch Studio Discount" },
  FLOW10: { code: "FLOW10", discountPercent: 10, label: "10% Creator Discount" },
};

export const CATALOG = [
  {
    id: "flow-cinema-vault-v3",
    slug: "google-flow-cinema-vault-v3",
    type: "prompt-pack",
    categoryLabel: "Google Flow Prompt Pack",
    durationOrPages: "120+ Shot Blueprints",
    badge: "Bestseller · Google Flow & Veo 3",
    title: "Google Flow Cinema Prompt Vault (120+ Shot Blueprints)",
    subtitle:
      "Camera-blocked, multi-shot Google Flow & Veo prompts engineered for film-grade motion, character consistency, and zero plastic AI look.",
    priceInr: 1499,
    originalPriceInr: 2999,
    rating: 4.9,
    students: 1420,
    format: "Interactive Prompt Vault + PDF Reference",
    accent: "from-amber-400 via-orange-500 to-rose-500",
    image: "/assets/media/neon-photostudio.png",
    previewPrompt:
      "35mm anamorphic medium tracking shot, rain-slicked Tokyo alley at 02:14 AM, lone cyber-courier in matte waxed trench coat, tungsten sodium backlight piercing drifting mist, slow dolly push-in 40mm Panavision C-Series, subtle halation, 24fps film cadence --no morphing, --no glossy skin",
    highlights: [
      "120+ modular Google Flow shot templates across Sci-Fi, Brand Ads, Neo-Noir & Product CGI",
      "Exact Lens, Focal Length, Dolly/Crane & Lighting blocks calibrated for Google Flow + Veo",
      "Character Seed & Reference-Frame Continuity system for multi-scene films",
      "Negative-constraint guardrails eliminating flicker, warped hands, and plastic skin",
    ],
    deliverables: [
      "JSON Prompt Vault export for rapid Scenebuilder workflows",
      "DRM-free Searchable Reference PDF with lens & Kelvin lighting tables",
      "4 annotated multi-cut master shot recipes with Flow continuity notes",
      "Full commercial client-work usage license",
    ],
    sampleChapters: [
      {
        chapter: "Blueprint 01",
        title: "Why Most AI Prompts Look Synthetic (And How Camera Grammar Fixes It)",
        excerpt:
          "Default AI prompts stack vague adjectives like 'hyperrealistic 8k cinematic masterpiece' which trigger over-sharpened HDR skin and unstable motion. Google Flow responds far better to physical camera constraints: exact focal length (e.g., 40mm Panavision C-Series), one motivated light source (sodium streetlamp or overhead softbox), and a single camera trajectory.",
        keyTakeaway: "Replace quality buzzwords with lens physics, light temperature (2700K/5600K), and one clean camera vector.",
      },
      {
        chapter: "Blueprint 02",
        title: "Locking Frame Geometry Across Scenebuilder Jump-To Cuts",
        excerpt:
          "Carry one motivated light anchor and matching horizon line between Cut 01 and Cut 02. Keep camera speed smooth across cuts—transitioning directly from a static lock-off into an aggressive whip pan causes temporal smearing.",
        keyTakeaway: "Anchor one shared practical light and match camera energy across adjacent cuts.",
      },
    ],
    unlockedPrompts: [
      {
        title: "01 · Anamorphic Cyber-Noir Dolly Push",
        lens: "40mm Panavision C-Series · 24fps · 2.39:1",
        prompt:
          "35mm anamorphic medium tracking shot, rain-slicked basalt street at 02:14 AM, lone courier in matte charcoal waxed trench coat holding a glowing brass lantern, cool cyan neon bounce from wet asphalt vs warm sodium rim light, slow 15-degree dolly push-in, atmospheric rain streaks, natural film grain, subtle optical halation.",
        flowNotes:
          "Use 2 reference frames in Google Flow Ingredients; set camera motion to Slow Push In; lock lighting keyword 'sodium rim light' across all cuts.",
      },
      {
        title: "02 · Luxury Watch Macro CGI Orbit",
        lens: "100mm Macro Probe · 60fps -> 24fps",
        prompt:
          "Studio macro product cinematography of a brushed titanium tourbillon watch suspended inside dark obsidian water droplets, pinpoint volumetric top-spot light grazing sapphire crystal facets, micro-caustics refracting across black slate, ultra-smooth 90-degree orbital arc, razor-sharp focus pull from crown to escapement.",
        flowNotes:
          "Pair with a clean transparent studio reference still in Google Flow Frames-to-Video; keep motion speed conservative to preserve dial numerals.",
      },
      {
        title: "03 · Desert Monolith Aerial Crane Reveal",
        lens: "24mm Wide Prime · Golden Hour",
        prompt:
          "Sweeping helicopter crane ascent starting low over wind-carved crimson sand dunes, rising behind a lone explorer in dusty linen robes toward a colossal matte-black floating geometric monolith casting a kilometer-long shadow at dusk, warm amber horizon haze, Hans Zimmer scale atmosphere, steady gyroscopic horizon.",
        flowNotes:
          "Ideal opening shot in Flow Scenebuilder; extend clip using 'Jump To' with reverse crane pull-back for Shot 02.",
      },
      {
        title: "04 · Commercial Perfume Liquid Explosion",
        lens: "85mm Phantom High-Speed · 120fps",
        prompt:
          "Ultra-high-speed commercial studio shot, amber glass fragrance bottle emerging cleanly from an explosive crown of molten gold liquid and fine mist particles against a pitch-black cyclorama, crisp rim specular highlights, slow-motion fluid ribbons suspended mid-air, luxury editorial color grade.",
        flowNotes:
          "Feed front-label product PNG as Start Frame in Google Flow; describe only fluid and lighting motion, never alter bottle typography.",
      },
    ],
  },
  {
    id: "google-flow-director-bible-pdf",
    slug: "google-flow-director-bible-pdf",
    type: "pdf",
    categoryLabel: "PDF Playbook",
    durationOrPages: "94 Pages · Searchable PDF",
    badge: "94-Page Digital PDF",
    title: "The Google Flow & AI Cinematography Bible (2026 Edition)",
    subtitle:
      "Complete downloadable PDF playbook covering Scenebuilder, Ingredients-to-Video, camera grammar, lighting physics, and color pipelines.",
    priceInr: 799,
    originalPriceInr: 1599,
    rating: 4.9,
    students: 2150,
    format: "DRM-Free Searchable PDF (94 Pages + Cheat Sheets)",
    accent: "from-sky-400 via-cyan-400 to-indigo-500",
    image: "/assets/media/cinema-lobby.png",
    previewPrompt:
      "Chapter 04 Blueprint: [Shot Size] + [Lens & Sensor] + [Subject Silhouette & Wardrobe] + [Key/Fill Lighting Ratio] + [Camera Vector] + [Atmospheric Medium] + [Color Grade].",
    highlights: [
      "94-page structured PDF manual with visual lighting & lens comparison matrices",
      "Google Flow Scenebuilder workflow: chaining 8-second cuts into cohesive 3-minute short films",
      "Consistent Character & Wardrobe locking formula using 3-angle reference sheets",
      "Audio & SFX timing checklist for dialogue, foley, and DaVinci Resolve finishing",
    ],
    deliverables: [
      "94-page DRM-free searchable Director Bible PDF",
      "7-Layer Google Flow Shot Formula quick-reference card",
      "3-Angle Character Turnaround & Wardrobe Anchor checklist",
      "DaVinci Resolve ACEScct finishing & foley timing template",
    ],
    sampleChapters: [
      {
        chapter: "Chapter 01",
        title: "The 7-Layer Google Flow Shot Formula",
        excerpt:
          "Every cohesive AI film shot follows an explicit hierarchy: (1) Shot Scale & Framing, (2) Lens & Aspect, (3) Subject Micro-Action, (4) Motivated Lighting Geometry, (5) Atmospheric Medium, (6) Single Camera Trajectory, and (7) Film Stock & Texture Restraint. Keeping this order consistent lets Google Flow prioritize silhouette and motion before color grading.",
        keyTakeaway: "Order matters: describe framing and lighting geometry before atmospheric haze or film grain.",
      },
      {
        chapter: "Chapter 04",
        title: "Character Continuity Across 12+ Scenebuilder Cuts",
        excerpt:
          "To prevent face drift between wide shots and close-ups, generate a neutral 3-angle character turnaround sheet on flat overcast lighting first. Feed that sheet into Google Flow Ingredients alongside an explicit wardrobe anchor (collar cut, fabric weave, hair parting) repeated verbatim in every shot prompt.",
        keyTakeaway: "Never rely on character names alone—lock fabric texture, hair silhouette, and lighting temperature verbatim.",
      },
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
    categoryLabel: "AI Filmmaking Academy",
    durationOrPages: "18 Video Modules · 6.5 Hours",
    badge: "Flagship Academy · 18 Modules",
    title: "AI Filmmaking & Commercial CGI Studio Masterclass",
    subtitle:
      "Learn end-to-end AI cinema production from scratch: script breakdown, Google Flow pipelines, Morphic-style frame compositing, and client pitching.",
    priceInr: 3999,
    originalPriceInr: 7999,
    rating: 5.0,
    students: 680,
    format: "18 HD Video Modules + Project Files + Lifetime Updates",
    accent: "from-violet-400 via-fuchsia-400 to-amber-300",
    image: "/assets/media/cinema-hall.png",
    previewPrompt:
      "Module 07 Live Breakdown: Turning a 1-page brand brief into a 45-second commercial pitch reel using Google Flow Scenebuilder + Resolve ACEScct.",
    highlights: [
      "18 step-by-step studio lessons (beginner to commercial AI director level)",
      "Real client ad breakdown: automotive, luxury watch, SaaS launch film & sci-fi trailer",
      "Includes Google Flow Cinema Prompt Vault + Director Bible PDF free inside",
      "Pricing, licensing, and client delivery templates for Indian & global brands",
    ],
    deliverables: [
      "18-Module Academy curriculum & downloadable Studio Workbook PDF",
      "Real client ad case-study breakdowns (watch, automotive, SaaS)",
      "Commercial pitching deck & INR/USD licensing rate card",
      "Lifetime updates for new Google Flow & Veo model releases",
    ],
    sampleChapters: [
      {
        chapter: "Module 07",
        title: "Pitching & Pricing Commercial AI Films for Brands",
        excerpt:
          "Brands don't buy AI clips—they buy creative direction, shot consistency, typography discipline, and fast turnaround. Inside Module 07 we dissect a 45-second luxury watch pitch: pre-viz moodboard, Start-Frame PNG preservation in Google Flow, Resolve halation pass, and tiered licensing rates.",
        keyTakeaway: "Sell complete story-driven 30–45s spots with locked product typography, not raw clips.",
      },
      {
        chapter: "Module 12",
        title: "ACEScct Color, Optical Halation & 3-Stem Sound Design",
        excerpt:
          "Raw AI renders feel disconnected until graded onto a single print curve. Learn how to match highlight roll-off, add subtle 35mm optical halation, and layer room tone plus foley stems so every cut locks together seamlessly.",
        keyTakeaway: "Unified print curve + 3-stem audio transforms generated clips into theatrical cinema.",
      },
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
    categoryLabel: "Google Flow Prompt Pack",
    durationOrPages: "60 Commercial Prompts",
    badge: "Agency Pack · 60 Prompts",
    title: "High-Ticket Brand & Product Commercials for Google Flow",
    subtitle:
      "Ready-to-shoot prompts for skincare, sneakers, tech hardware, luxury beverages, and automotive hero spots.",
    priceInr: 999,
    originalPriceInr: 1999,
    rating: 4.8,
    students: 890,
    format: "60 Commercial Prompts + Shot List PDF",
    accent: "from-emerald-400 via-teal-400 to-cyan-500",
    image: "/images/macro-watch.jpg",
    previewPrompt:
      "120fps tabletop motion-control whip pan across matte ceramic earbuds resting on travertine stone, warm morning window gobo shadows, subtle dust motes...",
    highlights: [
      "60 agency-tested prompts built specifically for commercial product reveals",
      "Exact tabletop motion-control & phantom high-speed camera directives",
      "Product-label preservation tips using Google Flow Start/End frame anchors",
    ],
    deliverables: [
      "60 agency-ready commercial shot blueprints (JSON + PDF)",
      "Start/End Frame label-preservation guide for consumer brands",
      "Tabletop macro, liquid splash & low-angle sneaker sprint templates",
    ],
    sampleChapters: [
      {
        chapter: "Agency Playbook",
        title: "Preserving Product Logos During High-Speed Camera Moves",
        excerpt:
          "Fast orbital moves frequently warp brand typography on bottles and watches. Keep Start Frame fidelity intact by anchoring a crisp front-lit packshot PNG and limiting camera motion to clean linear sliders or subtle 30-degree arcs.",
        keyTakeaway: "Use linear slider pushes over aggressive 360 orbits whenever a label faces the lens.",
      },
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
    categoryLabel: "PDF Playbook",
    durationOrPages: "48 Pages · Visual Lighting Guide",
    badge: "48-Page Visual Guide PDF",
    title: "Volumetric Lighting & Color Psychology for AI Directors",
    subtitle:
      "Master motivated lighting, split-toning, Kodak 2383 look emulation, and optical lens imperfections in your prompts.",
    priceInr: 499,
    originalPriceInr: 999,
    rating: 4.9,
    students: 1120,
    format: "Downloadable Illustrated PDF (48 Pages)",
    accent: "from-rose-400 via-pink-500 to-purple-500",
    image: "/assets/media/colorful-studio.png",
    previewPrompt:
      "Lighting Recipe — Chiaroscuro Studio Portrait: Single 4x4 diffused overhead softbox, negative fill camera-left, 3200K warm practical kicker behind shoulder...",
    highlights: [
      "32 named lighting setups translated directly into Google Flow prompt phrasing",
      "Film stock & lens recipe cheat sheet (Cooke S4, Panavision C-Series, 16mm Vision3)",
      "How to fix flat AI midtones and synthetic saturation before post-production",
    ],
    deliverables: [
      "48-page illustrated Volumetric Lighting & Color PDF",
      "32 copy-paste lighting setups (Chiaroscuro, Sodium Rain, Golden Hour)",
      "Optical lens & print film stock prompt modifier matrix",
    ],
    sampleChapters: [
      {
        chapter: "Setup 09",
        title: "Motivated Dual-Temperature Night Exteriors (2700K vs 5600K)",
        excerpt:
          "Flat single-color lighting screams 'AI render'. Pair a warm 2700K interior source (dashboard glow, tungsten lamp, firelight) on skin tones against a cool 5600K ambient exterior (rain reflections, blue hour sky) for instant three-dimensional depth.",
        keyTakeaway: "Always name two opposing Kelvin color temperatures and their physical sources.",
      },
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
    categoryLabel: "Free Starter PDF",
    durationOrPages: "18 Pages · Free Instant Kit",
    badge: "Free Starter Kit",
    title: "Google Flow Quickstart & 10 Signature Cinema Prompts",
    subtitle:
      "Try Dream CGI free: instant downloadable PDF quickstart + 10 production-ready Google Flow prompts with camera blocking notes.",
    priceInr: 0,
    originalPriceInr: 499,
    rating: 4.9,
    students: 5400,
    format: "Instant Free PDF + 10 Unlocked Prompts",
    accent: "from-zinc-200 via-zinc-400 to-zinc-200",
    image: "/images/brutalist-studio.jpg",
    previewPrompt:
      "24mm wide establishing shot, brutalist concrete cliffside studio overlooking stormy North Sea at blue hour, warm interior firelight spilling onto wet glass...",
    highlights: [
      "100% free instant download — test our PDF quality & Google Flow prompt structure first",
      "10 copy-paste Google Flow prompts with lens, motion, and continuity annotations",
      "Quickstart checklist for framing, pacing, and avoiding AI motion artifacts",
    ],
    deliverables: [
      "Free 18-page Google Flow Quickstart PDF",
      "10 production-ready starter prompts in JSON & copyable vault",
      "3-shot sequence pacing checklist for clean continuity",
    ],
    sampleChapters: [
      {
        chapter: "Quickstart",
        title: "Your First Cohesive 3-Shot Google Flow Sequence",
        excerpt:
          "Start wide (24mm) to lock location geometry, cut to a medium tracking shot (40mm) carrying the exact same practical light source, and finish with a slow macro push (85mm) where motion slows down cleanly.",
        keyTakeaway: "Wide -> Medium -> Macro progression feels intentional and minimizes temporal distortion.",
      },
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
  {
    id: "director-complete-bundle",
    slug: "dreamcgi-director-complete-bundle",
    type: "bundle",
    categoryLabel: "Studio Bundle · Save 36%",
    durationOrPages: "5 Products Included · Complete Studio Suite",
    badge: "Studio Bundle · Save ₹2,796",
    title: "Complete AI Film Director Studio Bundle (All 5 Pro Releases)",
    subtitle:
      "Every flagship Dream CGI release in one studio vault: the 18-Module Masterclass, Cinema Prompt Vault, Commercial Ads Pack, 94-Page Director Bible, and Volumetric Lighting Manual.",
    priceInr: 4999,
    originalPriceInr: 7795,
    rating: 5.0,
    students: 410,
    format: "All-Access Bundle (Masterclass + 2 Prompt Vaults + 2 PDF Playbooks)",
    accent: "from-amber-300 via-amber-500 to-sky-400",
    image: "/assets/media/filmstrip-projector.png",
    bundleItemIds: [
      "dreamcgi-masterclass-cohort",
      "flow-cinema-vault-v3",
      "google-flow-director-bible-pdf",
      "flow-ads-commercial-pack",
      "lighting-luts-pdf-manual",
    ],
    previewPrompt:
      "Complete Director Suite: Unlocks all 18 Academy Modules, 180+ Google Flow & Commercial Shot Blueprints, and 142 pages of searchable cinematography PDF playbooks.",
    highlights: [
      "Includes all 5 flagship paid releases with 36% instant bundle savings (extra 20% off with DREAM20)",
      "18-Module AI Filmmaking & Commercial CGI Studio Masterclass + Workbook PDF",
      "180+ Google Flow Cinema & Commercial Ad Prompts with JSON Vault exports",
      "142 total pages across The Director Bible (94p) and Volumetric Lighting Guide (48p)",
    ],
    deliverables: [
      "AI Filmmaking & Commercial CGI Studio Masterclass (18 Modules)",
      "Google Flow Cinema Prompt Vault (120+ Shot Blueprints)",
      "The Google Flow & AI Cinematography Bible (94-Page PDF)",
      "High-Ticket Brand & Product Commercials Pack (60 Prompts)",
      "Volumetric Lighting & Color Psychology Manual (48-Page PDF)",
    ],
    sampleChapters: [
      {
        chapter: "Bundle Architecture",
        title: "End-to-End Pipeline: From Blank Brief to Graded Client Master",
        excerpt:
          "Start with the 94-page Director Bible to lock your 7-layer shot grammar, load shot recipes from both Prompt Vaults into Google Flow Scenebuilder, dial in 32 motivated lighting setups, and finish with Module 07–18 Resolve color & agency pitching workflows.",
        keyTakeaway: "Every unlocked child product appears individually in your Library with instant PDF & JSON exports.",
      },
    ],
    unlockedPrompts: [
      {
        title: "Studio Bundle · Master Director Pipeline Key",
        lens: "All 5 Pro Releases Unlocked",
        prompt:
          "Complete Director Workflow: [1. Director Bible 7-Layer Grammar] -> [2. Cinema Vault & Commercial Pack Templates] -> [3. Volumetric Lighting Kelvin Matrix] -> [4. Masterclass Resolve ACEScct & Client Delivery].",
        flowNotes: "Purchasing this bundle automatically unlocks all 5 individual products inside My Studio Library.",
      },
    ],
  },
  {
    id: "commercial-ad-kit-bundle",
    slug: "dreamcgi-commercial-ad-kit-bundle",
    type: "bundle",
    categoryLabel: "Studio Bundle · Save 33%",
    durationOrPages: "3 Products Included · Agency Ad Kit",
    badge: "Agency Bundle · Save ₹998",
    title: "Commercial Brand & Ad Producer Kit (3-Pack Bundle)",
    subtitle:
      "Built for freelance AI directors and boutique creative agencies shipping luxury watch, tech hardware, skincare, and automotive commercials.",
    priceInr: 1999,
    originalPriceInr: 2997,
    rating: 4.9,
    students: 530,
    format: "3-Product Agency Bundle (2 Prompt Vaults + Lighting PDF)",
    accent: "from-emerald-400 via-sky-400 to-indigo-500",
    image: "/assets/media/studio-flood-lights.png",
    bundleItemIds: [
      "flow-ads-commercial-pack",
      "flow-cinema-vault-v3",
      "lighting-luts-pdf-manual",
    ],
    previewPrompt:
      "Agency Commercial Rig: Combine 120 Cinema Blueprints + 60 Tabletop/Product Commercial Prompts + 32 Volumetric Lighting Recipes in one discounted kit.",
    highlights: [
      "Combines Cinema Prompt Vault, Commercial Ads Pack & Volumetric Lighting PDF",
      "Save ₹998 immediately vs purchasing the 3 commercial kits separately",
      "180+ shot templates + 32 physical lighting setups for client commercial spots",
      "Includes downloadable JSON Vaults and DRM-free PDFs for every included kit",
    ],
    deliverables: [
      "High-Ticket Brand & Product Commercials for Google Flow (60 Prompts)",
      "Google Flow Cinema Prompt Vault (120+ Shot Blueprints)",
      "Volumetric Lighting & Color Psychology for AI Directors (48-Page PDF)",
    ],
    sampleChapters: [
      {
        chapter: "Agency Workflow",
        title: "Pitching & Delivering 30-Second Commercials in 48 Hours",
        excerpt:
          "Pair Start-Frame product anchors from the Commercial Ads Pack with dual-temperature lighting physics from the Volumetric Lighting Guide and Scenebuilder transitions from the Cinema Prompt Vault.",
        keyTakeaway: "All 3 included releases unlock separately in your Digital Library with PDF & JSON exports.",
      },
    ],
    unlockedPrompts: [
      {
        title: "Agency Bundle · Commercial Production Checklist",
        lens: "100mm Macro Probe + 40mm Anamorphic",
        prompt:
          "Commercial Pipeline: Lock hero product Start Frame PNG -> Apply dual-temperature rim lighting -> Render 3 linear slider reveals -> Unify print tone curve and audio foley stems.",
        flowNotes: "Purchasing this bundle unlocks all 3 child products in My Studio Library.",
      },
    ],
  },
];

export function getPublicCatalogItem(item) {
  const { unlockedPrompts, ...publicItem } = item;
  return {
    ...publicItem,
    unlockedPromptCount: unlockedPrompts.length,
  };
}

export function getPublicCatalog() {
  return CATALOG.map((item) => getPublicCatalogItem(item));
}

export function getCatalogItem(idOrSlug) {
  if (!idOrSlug) return undefined;
  const key = String(idOrSlug).trim();
  return CATALOG.find((item) => item.id === key || item.slug === key);
}

export function expandBundleItemIds(itemIds) {
  const expanded = [];
  const seen = new Set();
  for (const rawId of itemIds) {
    const item = getCatalogItem(rawId);
    if (!item) continue;
    if (item.type === "bundle" && Array.isArray(item.bundleItemIds) && item.bundleItemIds.length > 0) {
      for (const childId of item.bundleItemIds) {
        const child = getCatalogItem(childId);
        if (child && !seen.has(child.id)) {
          seen.add(child.id);
          expanded.push(child.id);
        }
      }
    } else if (!seen.has(item.id)) {
      seen.add(item.id);
      expanded.push(item.id);
    }
  }
  return expanded;
}
