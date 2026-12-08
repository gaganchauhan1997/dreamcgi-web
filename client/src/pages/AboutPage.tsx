import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Camera, Check, Film, Layers, ShieldCheck, Sparkles } from "lucide-react";
import { useStudioMotion } from "../hooks/useStudioMotion";
import { assetUrl } from "../lib/assets";
import { TrustStrip } from "../components/TrustStrip";

const BENCHMARKS = [
  { metric: "24 fps", label: "Cinema Cadence Standard", detail: "Calibrated for theatrical motion pacing, never jittery 60fps soap-opera AI artifacts." },
  { metric: "7 Layers", label: "Shot Grammar Architecture", detail: "Shot size, lens optics, silhouette, lighting geometry, medium, camera vector, film stock." },
  { metric: "142 Pages", label: "Searchable PDF Playbooks", detail: "DRM-free manuals engineered for desktop reference and on-set agency production." },
  { metric: "100%", label: "Commercial Client Rights", detail: "Ship paid commercials, launch films, and YouTube productions with zero royalty lock-in." },
];

const METHODOLOGY_PILLARS = [
  {
    title: "Cinematography First, Buzzwords Never",
    body: "Generic prompts like 'hyperrealistic 8k masterpiece' cause synthetic skin sheen and unstable faces. Dream CGI translates real Panavision, Cooke S4, and Kodak 2383 optical physics directly into Google Flow & Veo directives.",
    icon: Camera,
  },
  {
    title: "Multi-Cut Narrative Continuity",
    body: "Single 8-second clips don't make a film. Our Scenebuilder and Ingredients-to-Video pipelines lock wardrobe fabrics, horizon geometry, and dual-temperature Kelvin lighting across entire 30–180 second films.",
    icon: Layers,
  },
  {
    title: "Direct Digital Ownership",
    body: "Dream CGI (www.dreamcgi.com) is an independent creative studio—never a gated subscription trap. Pay once in INR via Razorpay and keep every PDF workbook, JSON prompt vault, and Masterclass update forever.",
    icon: ShieldCheck,
  },
];

export function AboutPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = "About Dream CGI — Independent AI Film Studio";
    }
  }, []);

  return (
    <div ref={containerRef} className="organimo-glow pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <section data-motion="hero" className="grid items-center gap-10 border-b border-white/[0.08] pb-16 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-[11px] text-amber-300">
              <Film className="h-3.5 w-3.5" />
              <span>INDEPENDENT STUDIO · WWW.DREAMCGI.COM</span>
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Directing AI cinema with{" "}
              <span className="font-normal text-amber-300" style={{ fontFamily: "var(--font-script)" }}>
                human lens discipline
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              Dream CGI is an independent AI filmmaking studio, academy, and digital publishing house built for
              commercial directors, motion designers, and creative agencies shipping real client productions with Google
              Flow and Veo.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/store"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200"
              >
                <span>Explore Storefront</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/academy"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 py-3 text-xs font-medium text-white transition hover:bg-white/10"
              >
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span>Preview Academy Modules</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="studio-card overflow-hidden rounded-3xl">
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={assetUrl("/assets/media/cinema-hall.png")}
                  alt="Dream CGI theatrical projection showcase"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-transparent" />
                <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/10 bg-black/75 p-4 backdrop-blur-md">
                  <p className="font-mono text-[10px] text-amber-300 uppercase">Studio Ethos</p>
                  <p className="mt-1 text-xs text-zinc-200">
                    Real directors control focal length, motivated light temperature, and cut rhythm—AI simply replaces the
                    lighting truck.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Production Benchmarks */}
        <section data-motion="stagger" className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENCHMARKS.map((b) => (
            <div key={b.label} data-motion-item className="studio-card rounded-3xl p-6">
              <p className="text-3xl font-bold text-white">{b.metric}</p>
              <p className="mt-1 font-mono text-[11px] text-amber-300 uppercase">{b.label}</p>
              <p className="mt-3 text-xs leading-relaxed text-zinc-300">{b.detail}</p>
            </div>
          ))}
        </section>

        {/* Methodology */}
        <section data-motion="reveal" className="mt-20">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-sky-300 uppercase">Methodology</p>
            <h2 className="mt-2 text-2xl font-semibold text-white sm:text-4xl">
              Why Dream CGI workflows hold up on commercial pitches
            </h2>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {METHODOLOGY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article key={pillar.title} className="studio-card rounded-3xl p-6 sm:p-7">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-white">{pillar.title}</h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-zinc-300">{pillar.body}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Visual Production Pair */}
        <section data-motion="reveal" className="mt-20 grid gap-6 md:grid-cols-2">
          <div className="studio-card overflow-hidden rounded-3xl">
            <img
              src={assetUrl("/assets/media/vintage-cinema-camera.png")}
              alt="Cinema camera optics reference"
              className="aspect-[16/9] w-full object-cover"
              loading="lazy"
            />
            <div className="p-6">
              <p className="font-mono text-[11px] text-amber-300 uppercase">Optics &amp; Camera Grammar</p>
              <h3 className="mt-1.5 text-lg font-semibold text-white">Physical Lens Calibration</h3>
              <ul className="mt-3 space-y-2 text-xs text-zinc-300">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Anamorphic vs spherical distortion recipes calibrated for Google Flow.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Explicit Start/End frame locking for luxury watch &amp; packaging logos.</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="studio-card overflow-hidden rounded-3xl">
            <img
              src={assetUrl("/images/brutalist-studio.jpg")}
              alt="Brutalist cliffside studio architecture"
              className="aspect-[16/9] w-full object-cover"
              loading="lazy"
            />
            <div className="p-6">
              <p className="font-mono text-[11px] text-sky-300 uppercase">Architectural Atmosphere</p>
              <h3 className="mt-1.5 text-lg font-semibold text-white">Motivated Dual-Kelvin Lighting</h3>
              <ul className="mt-3 space-y-2 text-xs text-zinc-300">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>2700K practical warmth vs 5600K exterior ambient contrast splits.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Kodak 2383 halation and DaVinci Resolve ACEScct finishing pipelines.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <div className="mt-16">
          <TrustStrip />
        </div>
      </div>
    </div>
  );
}
