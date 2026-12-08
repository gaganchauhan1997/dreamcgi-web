import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Film } from "lucide-react";
import { WorkflowsShowcase } from "../components/WorkflowsShowcase";
import { TestimonialsAndFaq } from "../components/TestimonialsAndFaq";
import { TrustStrip } from "../components/TrustStrip";
import { useStudioMotion } from "../hooks/useStudioMotion";

export function ShowcasePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = "Director Showcase & Case Studies — Dream CGI";
    }
  }, []);

  return (
    <div ref={containerRef} className="organimo-glow pt-24 pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          data-motion="hero"
          className="flex flex-col justify-between gap-6 pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 font-mono text-[11px] text-sky-300">
              <Film className="h-3.5 w-3.5" />
              <span>DIRECTOR SHOWCASE &amp; CASE STUDIES</span>
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Production reels built with{" "}
              <span className="font-normal text-amber-300" style={{ fontFamily: "var(--font-script)" }}>
                Dream CGI workflows
              </span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-zinc-300">
              Inspect the exact node pipeline, lens configuration, and Google Flow prompts behind each commercial and
              sci-fi film sequence.
            </p>
          </div>
          <Link
            to="/store"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200"
          >
            <span>Explore Studio Store</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <WorkflowsShowcase />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <TrustStrip />
      </div>

      <TestimonialsAndFaq />
    </div>
  );
}
