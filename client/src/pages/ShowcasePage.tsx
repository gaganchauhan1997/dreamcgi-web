import { WorkflowsShowcase } from "../components/WorkflowsShowcase";
import { TestimonialsAndFaq } from "../components/TestimonialsAndFaq";
import { motion } from "motion/react";
import { Film } from "lucide-react";

export function ShowcasePage() {
  return (
    <div className="pt-24 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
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
          <p className="mt-3 max-w-2xl text-sm text-zinc-400">
            Inspect the exact node pipeline, lens configuration, and Google Flow prompts behind each commercial and sci-fi film sequence.
          </p>
        </motion.div>
      </div>
      <WorkflowsShowcase />
      <TestimonialsAndFaq />
    </div>
  );
}
