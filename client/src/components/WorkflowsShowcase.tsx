import { useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, X } from "lucide-react";
import { FLOW_PIPELINES } from "../data/catalog";
import { useStudioMotion } from "../hooks/useStudioMotion";
import { assetUrl } from "../lib/assets";
import type { FlowPipeline } from "../types";
import { CinemaViewport, type CinemaPreset } from "./CinemaViewport";

const PRESET_MAP: Record<string, CinemaPreset> = {
  "cyber-noir-short": "noir",
  "luxury-watch-cgi": "macro",
  "desert-monolith-trailer": "monolith",
  "character-consistency": "sanctuary",
};

export function WorkflowsShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [selected, setSelected] = useState<FlowPipeline | null>(null);
  const [copied, setCopied] = useState(false);

  useStudioMotion(sectionRef);

  const handleCopy = async (text: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section
      ref={sectionRef}
      id="workflows"
      className="relative border-t border-white/[0.06] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          data-motion="reveal"
          className="flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <p className="font-mono text-xs tracking-widest text-sky-300 uppercase">
              Workflows · Built for Speed
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Google Flow pipelines in action
            </h2>
          </div>
          <p className="max-w-md text-sm text-zinc-300">
            Click any pipeline to inspect the exact node order—Ingredients, Camera Vector, Jump-To
            continuity, and prompt structure.
          </p>
        </div>

        <div data-motion="stagger" className="mt-12 grid gap-6 md:grid-cols-2">
          {FLOW_PIPELINES.map((pipe) => (
            <button
              key={pipe.id}
              type="button"
              data-motion-item
              onClick={() => setSelected(pipe)}
              className="studio-card group min-w-0 overflow-hidden rounded-3xl text-left transition duration-300 hover:-translate-y-1"
            >
              <div className="relative aspect-[16/9] overflow-hidden border-b border-white/[0.08]">
                <CinemaViewport preset={PRESET_MAP[pipe.id] || "noir"} />
                {pipe.image && (
                  <img
                    src={assetUrl(pipe.image)}
                    alt={pipe.title}
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-50 mix-blend-lighten transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
                <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                  <span className="truncate rounded-full border border-white/15 bg-black/70 px-3 py-1 font-mono text-[10px] text-zinc-200 backdrop-blur-md">
                    {pipe.tag}
                  </span>
                  <span className="shrink-0 rounded-full border border-white/15 bg-black/70 px-3 py-1 font-mono text-[10px] text-amber-300 backdrop-blur-md">
                    {pipe.duration}
                  </span>
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-xl font-semibold text-white transition group-hover:text-amber-200">
                      {pipe.title}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] text-zinc-400">{pipe.lensSpec}</p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-zinc-200 transition group-hover:bg-white group-hover:text-black">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-zinc-300">{pipe.summary}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Pipeline Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
        >
          <div className="studio-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-zinc-200 hover:bg-white/15"
              aria-label="Close pipeline details"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="font-mono text-xs text-amber-300 uppercase">{selected.tag}</span>
            <h3 className="mt-2 pr-10 text-2xl font-semibold text-white">{selected.title}</h3>
            <p className="mt-1 font-mono text-xs text-zinc-400">
              {selected.lensSpec} · {selected.duration}
            </p>

            <div className="mt-6 space-y-3">
              {selected.nodes.map((node) => (
                <div
                  key={node.step}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-400/15 font-mono text-xs font-semibold text-amber-300">
                    {node.step}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-white">{node.label}</p>
                    <p className="mt-0.5 text-xs text-zinc-300">{node.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-black/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-zinc-400 uppercase">
                  Sample Google Flow Prompt
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(selected.samplePrompt)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? "Copied" : "Copy Prompt"}</span>
                </button>
              </div>
              <p className="mt-2.5 font-mono text-xs leading-relaxed text-zinc-200">
                {selected.samplePrompt}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default WorkflowsShowcase;
