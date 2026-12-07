import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Check, Sparkles } from "lucide-react";
import { useStudio } from "../context/StudioContext";

export function PricingPage() {
  const { catalog, addToCart, grabFreeKit } = useStudio();

  const vault = catalog.find((i) => i.id === "flow-cinema-vault-v3");
  const masterclass = catalog.find((i) => i.id === "dreamcgi-masterclass-cohort");

  const tiers = [
    {
      name: "Starter Flow Kit",
      price: "FREE",
      subtitle: "Test our Google Flow structure & PDF layout risk-free.",
      features: [
        "Instant downloadable Quickstart PDF",
        "10 signature camera-blocked Google Flow prompts",
        "Wide -> Medium -> Macro sequence guide",
      ],
      cta: "Download Free Kit",
      highlight: false,
      action: grabFreeKit,
    },
    {
      name: "Google Flow Prompt Vault",
      price: vault ? `₹${vault.priceInr.toLocaleString("en-IN")}` : "₹1,499",
      subtitle: "For AI filmmakers & ad creators shipping client work fast.",
      features: [
        "120+ modular Google Flow & Veo shot blueprints",
        "Character Seed & Reference Continuity guide",
        "Commercial Macro, Cyber-Noir & Sci-Fi recipes",
        "Use code DREAM20 for 20% off",
      ],
      cta: "Add Prompt Vault to Bag",
      highlight: true,
      action: () => vault && addToCart(vault),
    },
    {
      name: "All-Access Masterclass",
      price: masterclass ? `₹${masterclass.priceInr.toLocaleString("en-IN")}` : "₹3,999",
      subtitle: "Complete 18-module academy + PDFs + Prompt Vault + lifetime updates.",
      features: [
        "18 HD studio production modules",
        "Includes Google Flow Cinema Vault + 94-Page Bible",
        "DaVinci Resolve ACEScct halation & sound sync",
        "Client pitching & commercial pricing templates",
      ],
      cta: "Add Masterclass to Bag",
      highlight: false,
      action: () => masterclass && addToCart(masterclass),
    },
  ];

  return (
    <div className="pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-[11px] text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>ONE-TIME PAYMENT · LIFETIME ACCESS</span>
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Simple studio pricing,{" "}
            <span className="font-normal text-amber-300" style={{ fontFamily: "var(--font-script)" }}>
              no monthly lock-in
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-zinc-400">
            Pay once via Razorpay (UPI, Cards, NetBanking). Keep every PDF playbook and Google Flow prompt blueprint forever.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`studio-card flex flex-col justify-between rounded-3xl p-7 ${
                tier.highlight ? "border-amber-400/50 ring-1 ring-amber-400/30" : ""
              }`}
            >
              <div>
                <p className="font-mono text-xs text-amber-300 uppercase">{tier.name}</p>
                <p className="mt-3 text-4xl font-bold text-white">{tier.price}</p>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{tier.subtitle}</p>

                <ul className="mt-6 space-y-3 border-t border-white/[0.08] pt-6">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-xs text-zinc-300">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={tier.action}
                className={`mt-8 w-full rounded-full py-3 text-xs font-semibold transition ${
                  tier.highlight
                    ? "bg-amber-400 text-black hover:bg-amber-300"
                    : "bg-white text-black hover:bg-amber-200"
                }`}
              >
                {tier.cta}
              </button>
            </div>
          ))}
        </div>

        <div className="studio-card mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6 sm:p-8">
          <div>
            <h2 className="text-lg font-semibold text-white">Need multi-seat team licensing or custom AI commercial production?</h2>
            <p className="mt-1 text-xs text-zinc-400">Book a custom studio brief or agency training session directly with Dream CGI.</p>
          </div>
          <Link
            to="/contact"
            className="rounded-full border border-white/20 bg-white/[0.05] px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/15"
          >
            Contact Studio Team →
          </Link>
        </div>
      </div>
    </div>
  );
}
