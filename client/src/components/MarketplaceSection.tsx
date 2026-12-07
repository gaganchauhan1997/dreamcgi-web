import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { BookOpen, Check, Download, Eye, FileText, Lock, Search, ShoppingBag, Sparkles, Star, Terminal } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import type { CatalogItem, ProductType } from "../types";

interface MarketplaceSectionProps {
  items: CatalogItem[];
  cartIds: string[];
  onAddToCart: (item: CatalogItem) => void;
  onInspectItem: (item: CatalogItem) => void;
  onQuickCheckout: (item: CatalogItem) => void;
}

const FILTERS: { id: "all" | ProductType; label: string }[] = [
  { id: "all", label: "All Studio" },
  { id: "prompt-pack", label: "Google Flow Prompts" },
  { id: "pdf", label: "PDF Playbooks" },
  { id: "course", label: "Masterclasses" },
];

const TYPE_ICON: Record<ProductType, typeof Terminal> = {
  "prompt-pack": Terminal,
  pdf: FileText,
  course: BookOpen,
};

export function MarketplaceSection({
  items,
  cartIds,
  onAddToCart,
  onInspectItem,
  onQuickCheckout,
}: MarketplaceSectionProps) {
  const { isItemUnlocked } = useStudio();
  const [filter, setFilter] = useState<"all" | ProductType>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesType = filter === "all" || item.type === filter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [items, filter, query]);

  return (
    <section id="marketplace" className="relative border-t border-white/[0.06] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs tracking-widest text-amber-300 uppercase">Dream CGI Storefront</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Courses, PDFs &amp;{" "}
              <span className="font-normal text-zinc-400" style={{ fontFamily: "var(--font-script)" }}>
                Google Flow Prompt Packs
              </span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-zinc-400">
              Instant digital delivery via <span className="text-zinc-200">Razorpay</span> (UPI, Cards, NetBanking). Use code{" "}
              <code className="rounded bg-amber-400/15 px-1.5 py-0.5 font-mono text-xs text-amber-300">DREAM20</code> for 20% off.
            </p>
          </div>

          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Google Flow, PDF, course..."
              aria-label="Search Dream CGI catalog"
              className="w-full rounded-full border border-white/10 bg-white/[0.04] py-2.5 pr-4 pl-10 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {FILTERS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                  active
                    ? "border-white bg-white text-zinc-950"
                    : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, idx) => {
            const Icon = TYPE_ICON[item.type];
            const inCart = cartIds.includes(item.id);
            const unlocked = isItemUnlocked(item.id);
            const isFree = item.priceInr === 0;
            const discountPct =
              item.originalPriceInr > item.priceInr
                ? Math.round(((item.originalPriceInr - item.priceInr) / item.originalPriceInr) * 100)
                : 0;

            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className="studio-card flex flex-col justify-between overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1"
              >
                <div>
                  <div className="relative overflow-hidden border-b border-white/[0.08] bg-zinc-950 p-5">
                    {item.image && (
                      <img
                        src={item.image}
                        alt=""
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
                        loading="lazy"
                      />
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090c] via-[#09090c]/85 to-transparent" />
                    <div className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent}`} />

                    <div className="relative flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/70 px-3 py-1 font-mono text-[10px] text-zinc-200 backdrop-blur-md">
                        <Icon className="h-3 w-3 text-amber-300" />
                        <span>{item.badge}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[11px] text-amber-300">
                        <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                        {item.rating.toFixed(1)}
                      </span>
                    </div>

                    <h3 className="relative mt-4 text-lg font-semibold leading-snug text-white">{item.title}</h3>
                    <p className="relative mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-300">{item.subtitle}</p>
                  </div>

                  <div className="p-5">
                    <div className="rounded-2xl border border-white/[0.07] bg-black/60 p-3.5">
                      <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500 uppercase">
                        <span>Sample Blueprint</span>
                        {unlocked ? (
                          <span className="text-emerald-400">UNLOCKED</span>
                        ) : !isFree ? (
                          <span className="inline-flex items-center gap-1 text-amber-300/90">
                            <Lock className="h-2.5 w-2.5" />
                            Full Pack Unlocks
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1.5 line-clamp-3 font-mono text-[11px] leading-relaxed text-zinc-300">
                        {item.previewPrompt}
                      </p>
                    </div>

                    <ul className="mt-4 space-y-2">
                      {item.highlights.slice(0, 3).map((hl) => (
                        <li key={hl} className="flex items-start gap-2 text-xs text-zinc-400">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="border-t border-white/[0.07] bg-black/30 p-5">
                  <div className="flex items-baseline justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-white">
                        {isFree ? "FREE" : `₹${item.priceInr.toLocaleString("en-IN")}`}
                      </span>
                      {item.originalPriceInr > item.priceInr && (
                        <span className="text-xs text-zinc-500 line-through">
                          ₹{item.originalPriceInr.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                    {discountPct > 0 && (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                        {isFree ? "STARTER GIFT" : `${discountPct}% OFF`}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onInspectItem(item)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-zinc-200 transition hover:border-white/30 hover:bg-white/[0.08]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>

                    {unlocked ? (
                      <Link
                        to="/library"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-400 px-4 py-2.5 text-xs font-semibold text-black transition hover:bg-emerald-300"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Open in Library</span>
                      </Link>
                    ) : isFree ? (
                      <button
                        type="button"
                        onClick={() => onQuickCheckout(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-amber-400 px-4 py-2.5 text-xs font-semibold text-black transition hover:bg-amber-300"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Download Free PDF</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddToCart(item)}
                        className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold transition ${
                          inCart
                            ? "border border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                            : "bg-white text-zinc-950 hover:bg-amber-200"
                        }`}
                      >
                        {inCart ? <Check className="h-3.5 w-3.5" /> : <ShoppingBag className="h-3.5 w-3.5" />}
                        <span>{inCart ? "In Bag" : "Add to Bag"}</span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
