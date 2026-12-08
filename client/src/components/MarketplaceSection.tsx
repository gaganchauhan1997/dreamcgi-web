import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Download,
  Eye,
  FileText,
  Layers,
  Lock,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Terminal,
} from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { useStudioMotion } from "../hooks/useStudioMotion";
import { assetUrl } from "../lib/assets";
import type { CatalogItem, ProductType } from "../types";

export interface MarketplaceSectionProps {
  items?: CatalogItem[];
  cartIds?: string[];
  onAddToCart?: (item: CatalogItem) => void;
  onInspectItem?: (item: CatalogItem) => void;
  onQuickCheckout?: (item: CatalogItem) => void;
}

const FILTERS: { id: "all" | ProductType; label: string }[] = [
  { id: "all", label: "All" },
  { id: "course", label: "Courses" },
  { id: "pdf", label: "PDF Playbooks" },
  { id: "prompt-pack", label: "Prompt Packs" },
  { id: "bundle", label: "Bundles" },
];

export const TYPE_ICON: Record<ProductType, typeof Terminal> = {
  "prompt-pack": Terminal,
  pdf: FileText,
  course: BookOpen,
  bundle: Layers,
};

export const TYPE_LABEL: Record<ProductType, string> = {
  "prompt-pack": "Prompt Pack",
  pdf: "PDF Playbook",
  course: "Academy Course",
  bundle: "Studio Bundle",
};

export function MarketplaceSection({
  items,
  cartIds,
  onAddToCart,
  onInspectItem,
  onQuickCheckout,
}: MarketplaceSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const {
    catalog,
    cart,
    addToCart,
    setInspectedItem,
    setCheckoutItems,
    isItemUnlocked,
    isBundleUnlocked,
  } = useStudio();

  const resolvedItems = items ?? catalog;
  const resolvedCartIds = cartIds ?? cart.map((c) => c.id);
  const handleAddToCart = onAddToCart ?? addToCart;
  const handleInspect = onInspectItem ?? setInspectedItem;
  const handleQuickCheckout = onQuickCheckout ?? ((item: CatalogItem) => setCheckoutItems([item]));

  const [filter, setFilter] = useState<"all" | ProductType>("all");
  const [query, setQuery] = useState("");

  useStudioMotion(sectionRef);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resolvedItems.filter((item) => {
      const matchesType = filter === "all" || item.type === filter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q) ||
        TYPE_LABEL[item.type].toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [resolvedItems, filter, query]);

  return (
    <section
      ref={sectionRef}
      id="marketplace"
      className="relative border-t border-white/[0.06] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          data-motion="reveal"
          className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div>
            <p className="font-mono text-xs tracking-widest text-amber-300 uppercase">
              Dream CGI Storefront
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Courses, PDFs,{" "}
              <span
                className="font-normal text-amber-300"
                style={{ fontFamily: "var(--font-script)" }}
              >
                Prompt Packs &amp; Bundles
              </span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-zinc-300">
              Instant digital delivery via <span className="text-white">Razorpay</span> (UPI,
              Cards, NetBanking). Apply code{" "}
              <code className="rounded bg-amber-400/15 px-1.5 py-0.5 font-mono text-xs text-amber-300">
                DREAM20
              </code>{" "}
              for 20% off or{" "}
              <Link to="/store" className="text-sky-300 underline decoration-sky-400/40 underline-offset-4 hover:text-sky-200">
                open full Store catalog →
              </Link>
            </p>
          </div>

          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses, PDFs, bundles..."
              aria-label="Search Dream CGI catalog"
              className="min-h-[44px] w-full rounded-full border border-white/12 bg-white/[0.04] py-2.5 pr-4 pl-10 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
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
                className={`min-h-[40px] rounded-full border px-4 py-2 text-xs font-medium transition ${
                  active
                    ? "border-white bg-white text-zinc-950 shadow-sm"
                    : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="studio-card mt-10 rounded-3xl p-10 text-center">
            <p className="text-sm font-medium text-white">No matching releases found.</p>
            <p className="mt-1 text-xs text-zinc-400">
              Try clearing your search or switching back to All releases.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setQuery("");
              }}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const Icon = TYPE_ICON[item.type];
              const typeLabel = TYPE_LABEL[item.type];
              const inCart = resolvedCartIds.includes(item.id);
              const unlocked =
                item.type === "bundle"
                  ? isBundleUnlocked(item)
                  : Boolean(isItemUnlocked(item.id));
              const isFree = item.priceInr === 0;
              const discountPct =
                item.originalPriceInr > item.priceInr
                  ? Math.round(
                      ((item.originalPriceInr - item.priceInr) / item.originalPriceInr) * 100
                    )
                  : 0;

              return (
                <article
                  key={item.id}
                  className="studio-card flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1"
                >
                  <div>
                    <div className="relative overflow-hidden border-b border-white/[0.08] bg-zinc-950 p-5">
                      {item.image && (
                        <img
                          src={assetUrl(item.image)}
                          alt={item.title}
                          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-luminosity"
                          loading="lazy"
                        />
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090c] via-[#09090c]/85 to-transparent" />
                      <div
                        className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent}`}
                      />

                      <div className="relative flex items-center justify-between gap-2">
                        <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-white/12 bg-black/70 px-3 py-1 font-mono text-[10px] text-zinc-200 backdrop-blur-md">
                          <Icon className="h-3 w-3 shrink-0 text-amber-300" />
                          <span className="truncate">{item.badge}</span>
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 font-mono text-[11px] text-amber-300">
                          <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                          {item.rating.toFixed(1)}
                        </span>
                      </div>

                      <div className="relative mt-3 flex items-center gap-2 font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                        <span>{typeLabel}</span>
                        {item.durationOrPages && (
                          <>
                            <span>·</span>
                            <span className="truncate text-zinc-300">{item.durationOrPages}</span>
                          </>
                        )}
                      </div>

                      <Link
                        to={`/product/${item.slug}`}
                        className="group relative mt-2 block"
                      >
                        <h3 className="text-lg font-semibold leading-snug text-white transition group-hover:text-amber-200">
                          {item.title}
                        </h3>
                      </Link>
                      <p className="relative mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-300">
                        {item.subtitle}
                      </p>
                    </div>

                    <div className="p-5">
                      <div className="rounded-2xl border border-white/[0.07] bg-black/60 p-3.5">
                        <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400 uppercase">
                          <span>
                            {item.type === "bundle" ? "Bundle Scope" : "Sample Blueprint"}
                          </span>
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
                          <li key={hl} className="flex items-start gap-2 text-xs text-zinc-300">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="border-t border-white/[0.07] bg-black/30 p-5">
                    <div className="flex items-baseline justify-between gap-2">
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

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleInspect(item)}
                        className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/30 hover:bg-white/[0.08]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Inspect</span>
                      </button>

                      <Link
                        to={`/product/${item.slug}`}
                        className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/30 hover:text-white"
                        aria-label={`View details for ${item.title}`}
                      >
                        <span>Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>

                      {unlocked ? (
                        <Link
                          to="/library"
                          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-black transition hover:bg-emerald-300"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Library</span>
                        </Link>
                      ) : isFree ? (
                        <button
                          type="button"
                          onClick={() => handleQuickCheckout(item)}
                          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-semibold text-black transition hover:bg-amber-300"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Free PDF</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAddToCart(item)}
                          className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                            inCart
                              ? "border border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                              : "bg-white text-zinc-950 hover:bg-amber-200"
                          }`}
                        >
                          {inCart ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <ShoppingBag className="h-3.5 w-3.5" />
                          )}
                          <span>{inCart ? "In Bag" : "Add to Bag"}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default MarketplaceSection;
