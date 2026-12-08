import type { AcademyLesson, CatalogItem, CouponInfo, FlowPipeline } from "../types";

export const FALLBACK_CATALOG: CatalogItem[] = [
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
          "Default AI prompts stack vague adjectives like 'hyperrealistic 8k cinematic masterpiece' which trigger over-sharpened HDR skin and unstable motion. Google Flow responds far better to physical camera constraints: exact focal length (e.g., 40mm Panavision C-Series), one motivated light source, and a single camera trajectory.",
        keyTakeaway: "Replace buzzwords with lens physics, Kelvin color temperatures, and one clean camera vector.",
      },
      {
        chapter: "Blueprint 02",
        title: "Locking Frame Geometry Across Scenebuilder Jump-To Cuts",
        excerpt:
          "Carry one motivated light anchor and matching horizon line between Cut 01 and Cut 02. Keep camera speed smooth across cuts—transitioning directly from a static lock-off into an aggressive whip pan causes temporal smearing.",
        keyTakeaway: "Anchor one shared practical light and match camera energy across adjacent cuts.",
      },
    ],
    unlockedPromptCount: 4,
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
          "Every cohesive AI film shot follows an explicit hierarchy: (1) Shot Scale & Framing, (2) Lens & Aspect, (3) Subject Micro-Action, (4) Motivated Lighting Geometry, (5) Atmospheric Medium, (6) Single Camera Trajectory, and (7) Film Stock & Texture Restraint.",
        keyTakeaway: "Describe framing and lighting geometry before atmospheric haze or film grain.",
      },
      {
        chapter: "Chapter 04",
        title: "Character Continuity Across 12+ Scenebuilder Cuts",
        excerpt:
          "To prevent face drift between wide shots and close-ups, generate a neutral 3-angle character turnaround sheet on flat overcast lighting first. Feed that sheet into Google Flow Ingredients alongside an explicit wardrobe anchor repeated verbatim in every shot prompt.",
        keyTakeaway: "Lock fabric texture, hair silhouette, and lighting temperature verbatim across every cut.",
      },
    ],
    unlockedPromptCount: 1,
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
          "Brands don't buy AI clips—they buy creative direction, shot consistency, typography discipline, and fast turnaround. Inside Module 07 we dissect a 45-second luxury watch pitch from pre-viz moodboard to final Resolve ACEScct grade.",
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
    unlockedPromptCount: 1,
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
          "Fast orbital moves frequently warp brand typography on bottles and watches. Anchor a crisp front-lit packshot PNG as your Start Frame and limit camera motion to linear sliders or subtle 30-degree arcs.",
        keyTakeaway: "Use linear slider pushes over aggressive 360 orbits whenever a label faces the lens.",
      },
    ],
    unlockedPromptCount: 2,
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
          "Flat single-color lighting screams 'AI render'. Pair a warm 2700K interior source on skin tones against a cool 5600K ambient exterior for instant three-dimensional depth.",
        keyTakeaway: "Always name two opposing Kelvin color temperatures and their physical sources.",
      },
    ],
    unlockedPromptCount: 1,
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
          "Start wide (24mm) to lock location geometry, cut to a medium tracking shot (40mm) carrying the exact same practical light source, and finish with a slow macro push (85mm).",
        keyTakeaway: "Wide -> Medium -> Macro progression minimizes temporal distortion.",
      },
    ],
    unlockedPromptCount: 2,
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
    unlockedPromptCount: 1,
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
    unlockedPromptCount: 1,
  },
];

export const FALLBACK_COUPONS: CouponInfo[] = [
  { code: "DREAM20", discountPercent: 20, label: "20% Launch Studio Discount" },
  { code: "FLOW10", discountPercent: 10, label: "10% Creator Discount" },
];

export const FLOW_PIPELINES: FlowPipeline[] = [
  {
    id: "cyber-noir-short",
    tag: "Google Flow Scenebuilder",
    title: "Rain-Slicked Cyber-Noir Sequence",
    summary:
      "Maintain identical character silhouette, trench coat fabric, and sodium/cyan rim lighting across 5 consecutive cuts.",
    duration: "00:24 · 5 Shots",
    lensSpec: "40mm Panavision C-Series · 2.39:1",
    palette: ["#0ea5e9", "#f59e0b", "#09090b"],
    image: "/assets/media/shanghai-bund-night.png",
    nodes: [
      { step: "01", label: "Ingredients Anchor", detail: "Lock character turnaround + matte charcoal coat reference still." },
      { step: "02", label: "Camera Vector", detail: "Slow 15° push-in with subtle handheld micro-breath at 24fps." },
      { step: "03", label: "Jump-To Extend", detail: "Carry sodium rim light & wet asphalt reflections into Cut 02–05." },
      { step: "04", label: "Audio & Grade", detail: "Layer rain foley + subtle Kodak 2383 halation in Resolve." },
    ],
    samplePrompt:
      "35mm anamorphic tracking shot, wet basalt alley at 02:14 AM, lone courier in waxed charcoal coat, cyan puddle bounce + warm sodium backlight, slow dolly push-in.",
  },
  {
    id: "luxury-watch-cgi",
    tag: "Commercial Macro CGI",
    title: "Tourbillon Obsidian Macro Reveal",
    summary:
      "Shoot ₹2L-caliber commercial hardware spots without a Bolt motion-control arm using Start/End Frame anchoring.",
    duration: "00:12 · 3 Shots",
    lensSpec: "100mm Macro Probe · T2.8",
    palette: ["#fbbf24", "#fb7185", "#111115"],
    image: "/images/macro-watch.jpg",
    nodes: [
      { step: "01", label: "Start Frame Lock", detail: "Feed clean studio packshot PNG to freeze typography & dial." },
      { step: "02", label: "Micro-Caustics", detail: "Drive pinpoint top-spot grazing light across dark slate water." },
      { step: "03", label: "Orbital Arc", detail: "Conservative 90° orbit keeping mechanical gears razor sharp." },
    ],
    samplePrompt:
      "Studio macro probe shot of brushed titanium tourbillon watch inside dark obsidian water droplets, pinpoint volumetric overhead spot, micro-caustics, 90-degree orbital arc.",
  },
  {
    id: "desert-monolith-trailer",
    tag: "Sci-Fi Worldbuilding",
    title: "Crimson Dune Monolith Aerial",
    summary:
      "Build IMAX-scale establishing shots and match reverse close-ups with consistent sun azimuth and atmospheric dust.",
    duration: "00:32 · 6 Shots",
    lensSpec: "24mm Wide Prime · Golden Hour",
    palette: ["#f97316", "#6366f1", "#0c0a09"],
    image: "/assets/media/vintage-cinema-camera.png",
    nodes: [
      { step: "01", label: "Horizon Gyro", detail: "Anchor sweeping helicopter crane ascent above crimson dunes." },
      { step: "02", label: "Scale Cue", detail: "Place lone linen-robed figure in lower-third for monumental scale." },
      { step: "03", label: "Reverse Cut", detail: "Keep warm amber haze at 18° elevation for reverse portrait." },
    ],
    samplePrompt:
      "Sweeping aerial crane ascent over wind-carved crimson sand dunes toward a colossal matte-black floating monolith at dusk, warm amber horizon haze, steady gyro horizon.",
  },
  {
    id: "character-consistency",
    tag: "Consistency Engine",
    title: "3-Angle Character Seed Workflow",
    summary:
      "Stop character faces morphing between shots. Our repeatable Google Flow Ingredients recipe used across 1,400+ projects.",
    duration: "00:45 · Multi-Scene",
    lensSpec: "50mm Cooke S4 · Natural Skin",
    palette: ["#38bdf8", "#a855f7", "#09090b"],
    image: "/images/brutalist-studio.jpg",
    nodes: [
      { step: "01", label: "Neutral Sheet", detail: "Generate 3-angle matte studio sheet with zero dramatic shadows." },
      { step: "02", label: "Wardrobe Anchor", detail: "Explicitly describe collar, fabric weave, and hair parting in every cut." },
      { step: "03", label: "Skin Restraint", detail: "Append film-grain + natural pore guardrails to avoid waxy AI skin." },
    ],
    samplePrompt:
      "50mm Cooke S4 medium close-up, same young architect in olive linen overshirt, overcast window key light, natural skin texture, shallow depth of field, subtle 35mm grain.",
  },
];

export const ACADEMY_LESSONS: AcademyLesson[] = [
  {
    id: "m1-visual-grammar",
    phase: "Phase 01 · Visual Grammar & Optics",
    number: "01",
    title: "Thinking Like a Cinematographer Inside AI Prompts",
    duration: "14:20",
    flowTool: "Google Flow · Text-to-Video",
    summary:
      "Why buzzwords break physics—and how specifying sensor size, focal length, and T-stop gives Google Flow deterministic framing.",
    cameraSpec: "40mm Panavision C-Series · 2.39:1 Anamorphic",
    lightingSpec: "Single Motivated Overhead Softbox + Negative Fill",
    promptRecipe:
      "40mm anamorphic medium shot of a watchmaker inspecting brass gears at a dark oak bench, single warm tungsten overhead task lamp, deep shadow negative fill camera-left, subtle dust motes, natural 35mm grain.",
    directorNotes: [
      "Never write '8k photorealistic masterpiece'—it forces synthetic HDR contrast.",
      "Specify focal length first so the AI commits to lens distortion and compression before painting textures.",
      "Name negative fill explicitly to keep shadows rich and cinematic.",
    ],
  },
  {
    id: "m2-character-lock",
    phase: "Phase 01 · Visual Grammar & Optics",
    number: "02",
    title: "Zero-Drift Character Turnarounds & Wardrobe Anchors",
    duration: "19:45",
    flowTool: "Google Flow · Ingredients-to-Video",
    summary:
      "Build a neutral 3-angle reference sheet and bind facial proportions, hair parting, and jacket texture across 10+ camera angles.",
    cameraSpec: "50mm Cooke S4 · Eye-Level Medium Close-Up",
    lightingSpec: "Diffused Overcast Window Key (5600K)",
    promptRecipe:
      "50mm Cooke S4 medium close-up of the reference architect in matte olive canvas jacket with brass zipper, overcast window key light camera-right, steady eye-line, subtle breathing motion, natural skin pores.",
    directorNotes: [
      "Generate reference sheets in flat lighting—never dramatic neon—so Google Flow can re-light them cleanly in new scenes.",
      "Repeat the exact fabric and collar phrasing verbatim in every subsequent cut.",
    ],
  },
  {
    id: "m3-scenebuilder",
    phase: "Phase 02 · Google Flow Scenebuilder",
    number: "03",
    title: "Chaining 8-Second Cuts with Jump-To & Extend",
    duration: "24:10",
    flowTool: "Google Flow · Scenebuilder",
    summary:
      "Edit multi-shot narrative sequences directly inside Flow: matching screen direction, 180-degree rule continuity, and motion momentum.",
    cameraSpec: "24mm Wide -> 40mm Medium -> 85mm Close-Up",
    lightingSpec: "Dual-Temperature 2700K Interior vs 5600K Rain",
    promptRecipe:
      "Seamless continuation from previous tracking shot: camera cranes smoothly down toward wet basalt steps as neon cyan signage reflects off rainwater, character turns left toward the doorway, steady 24fps cadence.",
    directorNotes: [
      "Always transition camera speed gently across Jump-To cuts; avoid jumping from static tripod to whip-pan.",
      "Carry at least one shared environmental prop (lantern, rain reflection, doorway light) between cuts.",
    ],
  },
  {
    id: "m4-commercial-macro",
    phase: "Phase 03 · Commercial Ads & Brand CGI",
    number: "04",
    title: "Product Label Preservation & High-Speed Macro Spots",
    duration: "22:30",
    flowTool: "Google Flow · Frames-to-Video",
    summary:
      "Turn a single studio product PNG into a luxury watch, sneaker, or fragrance commercial without warping brand logos.",
    cameraSpec: "100mm Macro Probe · Linear Slider",
    lightingSpec: "Pinpoint Specular Rim + Obsidian Water Caustics",
    promptRecipe:
      "100mm macro probe linear push-in toward a matte titanium timepiece resting on wet black slate, pinpoint top-spot rim light grazing sapphire crystal, fine mist droplets drifting slowly behind watch.",
    directorNotes: [
      "Feed an ultra-sharp transparent or dark-backdrop PNG as Start Frame.",
      "Use linear push/pull or 20° arcs when text labels are visible—save 360° orbits for silhouette shots.",
    ],
  },
  {
    id: "m5-resolve-finishing",
    phase: "Phase 04 · Color, Sound & Client Delivery",
    number: "05",
    title: "ACEScct Halation, Foley Sync & ₹1.5L+ Agency Pitching",
    duration: "26:00",
    flowTool: "DaVinci Resolve + Flow Stems",
    summary:
      "Unify multi-clip color temperature, add optical halation & 35mm grain, design layered soundscapes, and price commercial packages.",
    cameraSpec: "2.39:1 Timeline Master · 24fps",
    lightingSpec: "Kodak 2383 Print Curve Emulation",
    promptRecipe:
      "Client Deliverable Pipeline: Export 4K ProRes master -> Apply subtle 35mm optical halation on highlights -> Layer 3-stem audio (Ambience + Foley + Sub Score) -> Deliver 16:9 + 9:16 social cutdowns.",
    directorNotes: [
      "Sound sells 50% of AI video realism—add subtle room tone and footstep/cloth foley under every cut.",
      "Package deliverables as 30s hero spot + three 9:16 Reels cutdowns to triple perceived client value.",
    ],
  },
];

export const TESTIMONIALS = [
  {
    name: "Aarav Mehta",
    role: "Commercial Director · Mumbai",
    quote:
      "My agency pitched a watch campaign using Dream CGI's Google Flow macro prompts—client approved the ₹4.5L production in one meeting.",
  },
  {
    name: "Riya Deshmukh",
    role: "Motion Designer · Bengaluru",
    quote:
      "The 94-page PDF Bible fixed my biggest headache: character consistency across Scenebuilder cuts. Worth 10x the price.",
  },
  {
    name: "Kabir Malhotra",
    role: "Indie AI Filmmaker · Delhi",
    quote:
      "Finally a creator teaching real cinematography—focal lengths, motivated rim light, negative fill—not random buzzword prompts.",
  },
];

export const FAQS = [
  {
    q: "What makes Dream CGI prompts different for Google Flow & Veo?",
    a: "Every prompt is structured around real cinematography physics—shot size, lens focal length, motivated light sources, camera trajectory, and continuity anchors—tested directly inside Google Flow Scenebuilder and Ingredients-to-Video so shots don't morph or look synthetic.",
  },
  {
    q: "How do I receive the PDF Playbooks and Google Flow Prompt Packs after paying via Razorpay?",
    a: "Immediately after Razorpay payment verification, your order unlocks inside My Studio Library (/library): you can copy every full Google Flow prompt with one click and download DRM-free PDFs anytime.",
  },
  {
    q: "I'm a complete beginner—should I start with the Free Starter PDF or the Masterclass?",
    a: "Start by grabbing the ₹0 Google Flow Quickstart PDF or previewing chapters inside /playbooks and lessons inside /academy. Once you want end-to-end commercial filmmaking and live client breakdowns, unlock the 18-module Masterclass.",
  },
  {
    q: "Can I use Dream CGI prompts and techniques for paid client commercials?",
    a: "Yes. Every PDF playbook, prompt blueprint, and workflow taught inside Dream CGI includes full commercial usage rights for client ads, YouTube films, brand launches, and agency pitches.",
  },
];
