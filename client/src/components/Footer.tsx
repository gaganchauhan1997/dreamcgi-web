import { Film } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07] bg-black/70 py-14">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/15">
              <Film className="h-4 w-4 text-amber-300" />
            </span>
            <span className="text-base font-semibold text-white">Dream CGI</span>
          </div>
          <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-zinc-400">
            Independent AI filmmaking academy, technical PDF playbooks, and Google Flow prompt studio. Hosted on Oracle Cloud at{" "}
            <a href="https://www.dreamcgi.com" className="text-zinc-200 underline decoration-white/20 underline-offset-4 hover:text-amber-300">
              www.dreamcgi.com
            </a>
            .
          </p>
        </div>

        <div className="flex flex-wrap gap-6 text-xs text-zinc-400">
          <a href="#studio" className="hover:text-white">
            Flow Studio
          </a>
          <a href="#pillars" className="hover:text-white">
            Academy
          </a>
          <a href="#workflows" className="hover:text-white">
            Pipelines
          </a>
          <a href="#marketplace" className="hover:text-white">
            PDFs &amp; Prompts
          </a>
          <a href="#faq" className="hover:text-white">
            FAQ
          </a>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] px-4 pt-6 font-mono text-[11px] text-zinc-500 sm:px-6 lg:px-8">
        <span>© {new Date().getFullYear()} Dream CGI Studio. All rights reserved.</span>
        <span>Payments powered by Razorpay · Built for Google Flow Creators</span>
      </div>
    </footer>
  );
}
