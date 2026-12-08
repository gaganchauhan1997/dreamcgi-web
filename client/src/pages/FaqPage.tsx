import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, HelpCircle, Mail, Search } from "lucide-react";
import { useStudioMotion } from "../hooks/useStudioMotion";

type FaqCategory =
  | "All"
  | "Google Flow & Veo"
  | "Razorpay INR Checkout"
  | "PDF & Prompt Vault Delivery"
  | "Commercial Licensing & Refunds";

const FAQ_CATEGORIES: FaqCategory[] = [
  "All",
  "Google Flow & Veo",
  "Razorpay INR Checkout",
  "PDF & Prompt Vault Delivery",
  "Commercial Licensing & Refunds",
];

const FAQ_ITEMS: { category: Exclude<FaqCategory, "All">; q: string; a: string }[] = [
  {
    category: "Google Flow & Veo",
    q: "What makes Dream CGI prompts different for Google Flow & Veo 3?",
    a: "Every Dream CGI blueprint is built around physical camera grammar—shot scale, focal length (24mm–100mm), motivated Kelvin lighting geometry, negative fill, and a single camera vector—so Google Flow Scenebuilder and Ingredients-to-Video avoid plastic AI sheen and temporal morphing.",
  },
  {
    category: "Google Flow & Veo",
    q: "Do these workflows work for character consistency across multiple cuts?",
    a: "Yes. Both the 94-Page Director Bible PDF and the Cinema Prompt Vault include our 3-Angle Neutral Character Turnaround workflow and verbatim wardrobe anchoring system tested across 12+ consecutive Scenebuilder cuts.",
  },
  {
    category: "Google Flow & Veo",
    q: "I am new to AI filmmaking—where should I begin?",
    a: "Start by unlocking the ₹0 Google Flow Quickstart & 10 Signature Prompts PDF, then test our interactive 3-Cut Scenebuilder Composer on /prompts and preview the 5 free Academy lessons on /academy before upgrading to a Studio Bundle.",
  },
  {
    category: "Razorpay INR Checkout",
    q: "Which payment methods are supported at checkout?",
    a: "Dream CGI processes Indian Rupee (INR) payments through Razorpay supporting UPI (Google Pay, PhonePe, Paytm), Credit & Debit Cards (Visa, Mastercard, RuPay), and major Indian NetBanking providers. In preview environments without live Razorpay keys, you can complete safe simulated payments to test instant library unlocking.",
  },
  {
    category: "Razorpay INR Checkout",
    q: "Are there any recurring monthly subscriptions?",
    a: "No. Every course, PDF playbook, Google Flow prompt vault, and Studio Bundle is a one-time payment with lifetime access to downloads and future prompt updates.",
  },
  {
    category: "Razorpay INR Checkout",
    q: "Do promo codes stack with Studio Bundles?",
    a: "Yes! Both Studio Bundles already discount standalone prices by 33%–36%, and you can apply DREAM20 (20% off) or FLOW10 (10% off) inside /cart or /checkout.",
  },
  {
    category: "PDF & Prompt Vault Delivery",
    q: "How do I receive my PDFs and Prompt Packs after purchase?",
    a: "Immediately upon checkout completion, you are redirected to your verified Order Confirmation page (/order/:orderId) and your items are saved to My Studio Library (/library) with signed DRM-free PDF downloads, JSON Prompt Vault exports, and one-click copy buttons.",
  },
  {
    category: "PDF & Prompt Vault Delivery",
    q: "What happens if I switch browsers or clear my local storage?",
    a: "Visit /library (or /account or /orders) and enter either your checkout email address alone or your Order ID + Email. Our server verifies your paid order and immediately restores all PDF & JSON download tokens.",
  },
  {
    category: "PDF & Prompt Vault Delivery",
    q: "What format are the Prompt Vault exports delivered in?",
    a: "Every Prompt Vault unlocks both a formatted, searchable DRM-free PDF manual and a structured .json Prompt Vault file containing titles, lens specs, full prompt blocks, and Google Flow continuity notes.",
  },
  {
    category: "Commercial Licensing & Refunds",
    q: "Can I use Dream CGI prompts and techniques for paid client commercials?",
    a: "Yes. Every release includes a 100% commercial client-work usage license covering brand commercials, social reels, agency pitches, music videos, and monetized films.",
  },
  {
    category: "Commercial Licensing & Refunds",
    q: "What is your refund policy on digital PDFs and prompt vaults?",
    a: "Because PDFs and JSON prompt vaults are delivered DRM-free and unlocked immediately, completed digital downloads are generally non-refundable—which is why we offer the ₹0 Quickstart Kit, readable sample chapters on /playbooks, and 5 free Academy lessons on /academy first. If you experience duplicate charges or technical issues, contact us for prompt resolution.",
  },
];

export function FaqPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  const [category, setCategory] = useState<FaqCategory>("All");
  const [query, setQuery] = useState("");
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = "FAQ & Help Center — Dream CGI";
    }
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const matchCat = category === "All" || item.category === category;
      const matchQuery =
        !q ||
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [category, query]);

  return (
    <div ref={containerRef} className="organimo-glow pt-24 pb-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div data-motion="hero" className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 font-mono text-[11px] text-sky-300">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>FREQUENTLY ASKED QUESTIONS</span>
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Everything about{" "}
            <span className="font-normal text-amber-300" style={{ fontFamily: "var(--font-script)" }}>
              Dream CGI Studio
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-zinc-300">
            Answers on Google Flow workflows, Razorpay INR checkout, DRM-free PDF delivery, and commercial licensing.
          </p>
        </div>

        {/* Search & Category Filters */}
        <div className="mt-10 space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (e.g., Razorpay, Scenebuilder, JSON, license)..."
              aria-label="Search FAQ"
              className="min-h-11 w-full rounded-full border border-white/10 bg-[#0D0E12] py-3 pr-4 pl-11 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {FAQ_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setOpenIdx(0);
                  }}
                  className={`min-h-10 rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                    active
                      ? "border-white bg-white text-zinc-950"
                      : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="mt-10 space-y-3">
          {filtered.length === 0 ? (
            <div className="studio-card rounded-3xl p-10 text-center">
              <p className="text-sm font-medium text-white">No FAQ entries matched your search.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
                className="mt-4 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black"
              >
                Show All Questions
              </button>
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q} className="studio-card overflow-hidden rounded-2xl">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex min-h-14 w-full items-center justify-between gap-4 p-5 text-left"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-amber-300 uppercase">{item.category}</span>
                      <p className="mt-1 text-sm font-semibold text-white">{item.q}</p>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-amber-300" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/[0.06] bg-black/40 px-5 py-4 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Support CTA */}
        <div className="studio-card mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6 sm:p-8">
          <div>
            <h2 className="text-lg font-semibold text-white">Still have a production or order question?</h2>
            <p className="mt-1 text-xs text-zinc-300">
              Reach our studio team directly or restore an existing purchase in your Digital Library.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/library"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 py-2 text-xs font-medium text-white hover:bg-white/10"
            >
              <span>My Library</span>
            </Link>
            <Link
              to="/contact"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-200"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Contact Studio</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
