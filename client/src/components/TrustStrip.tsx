import { FileCheck2, IndianRupee, ShieldCheck, Zap } from "lucide-react";

export interface TrustStripProps {
  compact?: boolean;
  className?: string;
}

const TRUST_SIGNALS = [
  {
    icon: FileCheck2,
    title: "DRM-Free PDFs",
    detail: "Searchable offline manuals & cheat sheets",
    accent: "text-sky-300",
    border: "border-sky-400/20",
  },
  {
    icon: ShieldCheck,
    title: "Commercial Client Rights",
    detail: "100% cleared for paid ads & brand films",
    accent: "text-emerald-300",
    border: "border-emerald-400/20",
  },
  {
    icon: IndianRupee,
    title: "Razorpay INR Secured",
    detail: "UPI · Cards · NetBanking · Zero Hidden Fees",
    accent: "text-amber-300",
    border: "border-amber-400/20",
  },
  {
    icon: Zap,
    title: "Instant Library Unlock",
    detail: "PDFs, JSON Vaults & Lifetime Updates",
    accent: "text-violet-300",
    border: "border-violet-400/20",
  },
];

export function TrustStrip({ compact = false, className = "" }: TrustStripProps) {
  return (
    <div
      className={`grid gap-3 ${
        compact ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      } ${className}`}
      aria-label="Dream CGI studio guarantees"
    >
      {TRUST_SIGNALS.map((signal) => {
        const Icon = signal.icon;
        return (
          <div
            key={signal.title}
            className="studio-panel flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:border-white/15"
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-black/50 ${signal.border}`}
            >
              <Icon className={`h-4 w-4 ${signal.accent}`} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-zinc-100">{signal.title}</p>
              <p className="truncate text-[11px] text-zinc-400">{signal.detail}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default TrustStrip;
