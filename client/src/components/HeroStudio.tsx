import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Copy,
  Film,
  FolderLock,
  Layers,
  Sliders,
  Sparkles,
  Wand2,
} from "lucide-react";
import { CinemaViewport, type CinemaPreset } from "./CinemaViewport";
import { useStudioMotion } from "../hooks/useStudioMotion";
import { useStudio } from "../context/StudioContext";

const LazyThreeCinemaStage = lazy(() => import("./ThreeCinemaStage"));

export interface HeroStudioProps {
  onExploreStore?: () => void;
  onGrabFreeKit?: () => void;
}

type StudioTab = "canvas" | "prompt-lab" | "compose";

const SCENE_PRESETS: Record<
  CinemaPreset,
  { label: string; lens: string; ratio: string; caption: string; promptSnippet: string }
> = {
  noir: {
    label: "Cyber-Noir Alley",
    lens: "40mm Panavision C-Series",
    ratio: "2.39:1 · 24fps",
    caption: "Sodium backlight + cyan puddle bounce",
    promptSnippet:
      "35mm anamorphic tracking shot, rain-slicked basalt street at 02:14 AM, lone courier in waxed trench coat, cool cyan bounce + warm sodium rim light, slow push-in.",
  },
  monolith: {
    label: "Crimson Monolith",
    lens: "24mm Wide Prime",
    ratio: "2.00:1 · 24fps",
    caption: "Sweeping helicopter crane ascent at dusk",
    promptSnippet:
      "Sweeping aerial crane ascent over crimson sand dunes toward a colossal matte-black floating monolith at dusk, warm amber horizon haze, steady gyroscopic horizon.",
  },
  macro: {
    label: "Tourbillon Macro",
    lens: "100mm Macro Probe",
    ratio: "16:9 · 60fps",
    caption: "Pinpoint overhead spot + micro-caustics",
    promptSnippet:
      "Studio macro probe shot of brushed titanium tourbillon watch suspended in dark obsidian droplets, pinpoint top-spot light, 90-degree orbital arc.",
  },
  sanctuary: {
    label: "Cliffside Sanctuary",
    lens: "32mm Cooke S4",
    ratio: "2.39:1 · 24fps",
    caption: "Blue hour interior hearth vs stormy sea",
    promptSnippet:
      "32mm wide establishing shot, brutalist concrete cliffside studio above stormy North Sea at blue hour, warm 2700K firelight behind wet floor-to-ceiling glass.",
  },
};

const LENS_OPTIONS = [
  "24mm Wide Anamorphic",
  "40mm Panavision C-Series",
  "50mm Cooke S4",
  "100mm Macro Probe",
];
const MOTION_OPTIONS = [
  "Slow Dolly Push-In",
  "90° Orbital Arc",
  "Steadicam Follow",
  "Aerial Crane Ascent",
];
const LIGHT_OPTIONS = [
  "Warm Sodium Rim + Mist",
  "Chiaroscuro Overhead Softbox",
  "Golden Hour Backlight",
  "Neon Cyan Rain Bounce",
];

export function HeroStudio({ onExploreStore, onGrabFreeKit }: HeroStudioProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { grabFreeKit, isItemUnlocked } = useStudio();

  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<StudioTab>("canvas");
  const [preset, setPreset] = useState<CinemaPreset>("noir");
  const [selectedLens, setSelectedLens] = useState(LENS_OPTIONS[1]);
  const [selectedMotion, setSelectedMotion] = useState(MOTION_OPTIONS[0]);
  const [selectedLight, setSelectedLight] = useState(LIGHT_OPTIONS[0]);
  const [activeClip, setActiveClip] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useStudioMotion(sectionRef);

  const freeKitUnlocked = Boolean(isItemUnlocked("starter-flow-blueprint-free"));
  const handleFreeKit = onGrabFreeKit || grabFreeKit;

  const builtPrompt = `${selectedLens}, atmospheric cyber-cinema frame, ${selectedLight}, ${selectedMotion}, subtle 35mm Kodak Vision3 grain, natural skin & fabric physics, coherent silhouette --no plastic sheen`;

  const copyPrompt = async (text: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <section
      ref={sectionRef}
      id="top"
      className="organimo-glow relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-28"
    >
      {/* Ambient volumetric glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-12 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-amber-500/10 blur-[140px]" />
        <div className="absolute top-52 left-1/3 h-[320px] w-[520px] -translate-x-1/2 rounded-full bg-sky-500/10 blur-[130px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Announcement pill */}
        <div data-motion="hero" className="flex justify-center">
          <Link
            to="/store"
            className="shimmer-pill inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-1.5 text-center text-xs font-medium text-zinc-100 backdrop-blur-md transition hover:border-amber-300/45"
          >
            <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold tracking-wide text-black uppercase">
              2026 Vault
            </span>
            <span>Google Flow &amp; Veo 3 Blueprints · 94-Page Director PDF · Studio Bundles</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-amber-300" />
          </Link>
        </div>

        {/* Hero Typography */}
        <div data-motion="hero" className="mx-auto mt-8 max-w-4xl text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl lg:leading-[1.05]">
            Direct AI cinema{" "}
            <span className="block font-normal text-zinc-200">
              with{" "}
              <span
                className="inline-block bg-gradient-to-r from-amber-200 via-amber-400 to-sky-300 bg-clip-text pr-1 text-5xl text-transparent sm:text-7xl"
                style={{ fontFamily: "var(--font-script)" }}
              >
                real director control
              </span>
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            Dream CGI equips creators and agencies to ship commercial-grade AI films—through{" "}
            <span className="text-white">Academy Masterclasses</span>,{" "}
            <span className="text-white">DRM-free PDF playbooks</span>, and camera-blocked prompt
            vaults engineered for <span className="text-amber-300">Google Flow</span>.
          </p>

          <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              to="/store"
              onClick={() => {
                if (onExploreStore) onExploreStore();
              }}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-amber-500/10 transition hover:bg-amber-200"
            >
              <span>Explore Store &amp; Bundles</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            {freeKitUnlocked ? (
              <Link
                to="/library"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-6 py-3 text-sm font-medium text-emerald-200 transition hover:bg-emerald-500/25"
              >
                <FolderLock className="h-4 w-4 text-emerald-300" />
                <span>Open Starter Kit in Library</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleFreeKit}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 py-3 text-sm font-medium text-zinc-100 transition hover:border-white/30 hover:bg-white/[0.1]"
              >
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span>Download Free Starter PDF</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive Morphic-Style Studio Preview Window */}
        <div
          data-motion="hero"
          id="studio"
          className="studio-card relative mx-auto mt-14 max-w-6xl overflow-hidden rounded-3xl"
        >
          {/* Studio Top Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-black/55 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
              </div>
              <span className="hidden font-mono text-xs text-zinc-400 sm:inline">
                DreamCGI Studio / <span className="text-zinc-100">Google_Flow_Cut_01</span>
              </span>
            </div>

            {/* Interactive Tab Switcher */}
            <div className="flex max-w-full items-center overflow-x-auto rounded-full border border-white/10 bg-zinc-950/90 p-1">
              {[
                { id: "canvas" as const, label: "Flow Canvas", icon: Film },
                { id: "prompt-lab" as const, label: "Prompt Lab", icon: Wand2 },
                { id: "compose" as const, label: "Compose", icon: Layers },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      active ? "bg-white text-zinc-950 shadow-sm" : "text-zinc-300 hover:text-white"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="hidden items-center gap-2 font-mono text-[11px] text-emerald-400 md:flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span>WEBGL OPTICAL STAGE</span>
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-4 sm:p-6">
            {activeTab === "canvas" && (
              <div className="grid gap-5 lg:grid-cols-12">
                {/* 3D WebGL Cinema Viewport with Suspense + CinemaViewport SSR fallback */}
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/10 bg-black sm:aspect-[16/9] lg:col-span-8">
                  {mounted ? (
                    <Suspense fallback={<CinemaViewport preset={preset} />}>
                      <LazyThreeCinemaStage preset={preset} variant="hero" />
                    </Suspense>
                  ) : (
                    <CinemaViewport preset={preset} />
                  )}

                  {/* HUD overlays */}
                  <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2 font-mono text-[10px] text-zinc-200 sm:inset-x-4 sm:top-4 sm:text-[11px]">
                    <span className="truncate rounded-md border border-white/15 bg-black/65 px-2.5 py-1 backdrop-blur-md">
                      {SCENE_PRESETS[preset].lens}
                    </span>
                    <span className="shrink-0 rounded-md border border-amber-400/30 bg-black/65 px-2.5 py-1 text-amber-300 backdrop-blur-md">
                      REC · {SCENE_PRESETS[preset].ratio}
                    </span>
                  </div>

                  <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-3 sm:inset-x-4 sm:bottom-4">
                    <div className="max-w-lg rounded-xl border border-white/10 bg-black/75 p-3 backdrop-blur-md">
                      <p className="font-mono text-[10px] tracking-wider text-amber-300 uppercase">
                        Active Flow Rig · {SCENE_PRESETS[preset].caption}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-zinc-200">
                        {SCENE_PRESETS[preset].promptSnippet}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyPrompt(SCENE_PRESETS[preset].promptSnippet)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/15 bg-zinc-900/90 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-md transition hover:border-amber-400/50"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-amber-300" />
                      )}
                      <span>{copied ? "Copied!" : "Copy Shot"}</span>
                    </button>
                  </div>
                </div>

                {/* Right Shot Selector & Node Graph */}
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0B0C10]/90 p-4 lg:col-span-4">
                  <div>
                    <p className="font-mono text-[11px] tracking-wider text-zinc-400 uppercase">
                      Select Live Scene Preset
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2">
                      {(Object.keys(SCENE_PRESETS) as CinemaPreset[]).map((key) => {
                        const active = preset === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setPreset(key)}
                            className={`flex min-h-[44px] items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                              active
                                ? "border-amber-400/50 bg-amber-400/12 text-white"
                                : "border-white/[0.08] bg-white/[0.02] text-zinc-300 hover:border-white/20 hover:text-white"
                            }`}
                          >
                            <span className="font-medium">{SCENE_PRESETS[key].label}</span>
                            <span className="font-mono text-[10px] text-zinc-400">
                              {SCENE_PRESETS[key].lens.split(" ")[0]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/[0.08] bg-black/55 p-3.5">
                    <div className="flex items-center justify-between text-xs text-zinc-200">
                      <span className="font-medium">Google Flow Continuity</span>
                      <span className="font-mono text-[10px] text-emerald-400">LOCKED</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      Every Dream CGI Vault pack includes matching{" "}
                      <span className="text-zinc-200">Ingredients</span> &amp;{" "}
                      <span className="text-zinc-200">Scenebuilder</span> instructions so characters
                      stay identical across cuts.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "prompt-lab" && (
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-zinc-950/75 p-5 lg:col-span-7">
                  <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
                    <Sliders className="h-4 w-4" />
                    <span>Interactive Google Flow Prompt Builder</span>
                  </div>

                  <div>
                    <p className="mb-2 font-mono text-[11px] text-zinc-400 uppercase">
                      1. Lens &amp; Sensor
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {LENS_OPTIONS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setSelectedLens(item)}
                          className={`min-h-[38px] rounded-full border px-3.5 py-1.5 text-xs transition ${
                            selectedLens === item
                              ? "border-amber-400/60 bg-amber-400/15 text-amber-200"
                              : "border-white/10 bg-white/[0.03] text-zinc-300 hover:text-white"
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 font-mono text-[11px] text-zinc-400 uppercase">
                      2. Camera Motion
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {MOTION_OPTIONS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setSelectedMotion(item)}
                          className={`min-h-[38px] rounded-full border px-3.5 py-1.5 text-xs transition ${
                            selectedMotion === item
                              ? "border-sky-400/60 bg-sky-400/15 text-sky-200"
                              : "border-white/10 bg-white/[0.03] text-zinc-300 hover:text-white"
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 font-mono text-[11px] text-zinc-400 uppercase">
                      3. Motivated Lighting
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {LIGHT_OPTIONS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setSelectedLight(item)}
                          className={`min-h-[38px] rounded-full border px-3.5 py-1.5 text-xs transition ${
                            selectedLight === item
                              ? "border-violet-400/60 bg-violet-400/15 text-violet-200"
                              : "border-white/10 bg-white/[0.03] text-zinc-300 hover:text-white"
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-black/70 p-5 lg:col-span-5">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-zinc-400 uppercase">
                        Assembled Google Flow Output
                      </span>
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
                        Live Preview
                      </span>
                    </div>
                    <p className="mt-4 rounded-xl border border-white/10 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-200">
                      {builtPrompt}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => copyPrompt(builtPrompt)}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200"
                    >
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copied ? "Copied to Clipboard" : "Copy Demo Prompt"}</span>
                    </button>
                    <Link
                      to="/prompts"
                      className="text-xs font-medium text-amber-300 hover:text-amber-200"
                    >
                      Open 120+ Prompt Vault →
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "compose" && (
              <div className="rounded-2xl border border-white/[0.08] bg-zinc-950/80 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
                  <div>
                    <p className="text-sm font-medium text-white">
                      Scenebuilder Multi-Track Sequence
                    </p>
                    <p className="text-xs text-zinc-400">
                      Click any shot clip below to inspect how Dream CGI chains 8-second Google Flow
                      generations into a commercial film.
                    </p>
                  </div>
                  <span className="font-mono text-xs text-amber-300">
                    TC 00:00:0{activeClip * 8}:00 / 00:00:24:00
                  </span>
                </div>

                {/* Timeline tracks */}
                <div className="space-y-2.5 rounded-xl border border-white/[0.08] bg-black/70 p-4">
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {[
                      { name: "Cut 01 · Establishing Crane", spec: "24mm Wide · Blue Hour" },
                      { name: "Cut 02 · Character Push-In", spec: "40mm Anamorphic · Rim" },
                      { name: "Cut 03 · Macro Product Reveal", spec: "100mm Probe · 60fps" },
                    ].map((clip, i) => (
                      <button
                        key={clip.name}
                        type="button"
                        onClick={() => setActiveClip(i)}
                        className={`min-h-[48px] rounded-xl border p-3 text-left transition ${
                          activeClip === i
                            ? "border-amber-400/60 bg-amber-400/15 text-white"
                            : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/20"
                        }`}
                      >
                        <p className="text-xs font-semibold">{clip.name}</p>
                        <p className="mt-1 font-mono text-[10px] text-zinc-400">{clip.spec}</p>
                      </button>
                    ))}
                  </div>
                  <div className="rounded-lg border border-sky-400/20 bg-sky-400/10 px-3 py-2 font-mono text-[11px] text-sky-200">
                    V2 · Lighting &amp; Seed Continuity Pass — Color Temperature Locked (3200K /
                    5600K Split)
                  </div>
                  <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 font-mono text-[11px] text-emerald-200">
                    A1 · Foley Rain + Sub-Bass Braam + Dialogue Sync (DaVinci Resolve Stem)
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroStudio;
