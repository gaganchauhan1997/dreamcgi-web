import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, FileText, Terminal } from "lucide-react";
import { useStudioMotion } from "../hooks/useStudioMotion";

const PILLARS = [
  {
    to: "/academy",
    cta: "Open Academy Player",
    icon: BookOpen,
    eyebrow: "01 · Teach & Direct",
    title: "Learn real CGI & AI filmmaking",
    scriptTag: "Step-by-step Academy",
    description:
      "Master visual grammar, focal lengths, character turnaround sheets, and Google Flow Scenebuilder workflows—from first prompt to ₹1L+ commercial delivery.",
    accent: "text-amber-300",
    glow: "from-amber-400/20 to-transparent",
    chips: ["Interactive Lessons", "Real Client Briefs", "Progress Tracker"],
  },
  {
    to: "/playbooks",
    cta: "Read Sample Chapters",
    icon: FileText,
    eyebrow: "02 · Read & Reference",
    title: "Downloadable PDF playbooks",
    scriptTag: "DRM-Free Production Bibles",
    description:
      "Deeply illustrated technical manuals you keep offline forever: camera matrices, 32 motivated lighting recipes, and frame-anchoring cheat sheets.",
    accent: "text-sky-300",
    glow: "from-sky-400/20 to-transparent",
    chips: ["94-Page Flow Bible", "Lighting & LUTs", "Live Chapter Reader"],
  },
  {
    to: "/prompts",
    cta: "Open Google Flow Vault",
    icon: Terminal,
    eyebrow: "03 · Copy & Shoot",
    title: "Google Flow prompt vaults",
    scriptTag: "Zero plastic AI look",
    description:
      "Modular, camera-blocked prompts calibrated for Google Flow & Veo so your scenes maintain crisp skin texture, steady horizons, and exact character continuity.",
    accent: "text-violet-300",
    glow: "from-violet-400/20 to-transparent",
    chips: ["120+ Shot Blueprints", "Scenebuilder Composer", "Commercial Rights"],
  },
];

export function PillarsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useStudioMotion(sectionRef);

  return (
    <section ref={sectionRef} id="pillars" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-motion="reveal" className="max-w-2xl">
          <p className="font-mono text-xs tracking-widest text-amber-300 uppercase">
            Inside Dream CGI
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            One studio platform for{" "}
            <span
              className="font-normal text-amber-200"
              style={{ fontFamily: "var(--font-script)" }}
            >
              learning, PDFs &amp; Flow prompts
            </span>
          </h2>
        </div>

        <div data-motion="stagger" className="mt-12 grid gap-6 md:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                data-motion-item
                className="studio-card group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl p-7 transition duration-300 hover:-translate-y-1"
              >
                <div
                  className={`pointer-events-none absolute -top-24 -right-24 h-52 w-52 rounded-full bg-gradient-to-br ${pillar.glow} blur-2xl transition-opacity duration-500 group-hover:opacity-100`}
                />

                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-zinc-400">{pillar.eyebrow}</span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.04]">
                      <Icon className={`h-5 w-5 ${pillar.accent}`} />
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-semibold text-white">{pillar.title}</h3>
                  <p
                    className={`mt-1 text-lg ${pillar.accent}`}
                    style={{ fontFamily: "var(--font-script)" }}
                  >
                    {pillar.scriptTag}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-zinc-300">{pillar.description}</p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {pillar.chips.map((chip) => (
                      <span
                        key={chip}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-zinc-300"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  to={pillar.to}
                  className="mt-7 inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-white transition group-hover:text-amber-300"
                >
                  <span>{pillar.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default PillarsSection;
