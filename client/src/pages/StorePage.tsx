import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Check,
  Download,
  Eye,
  FileText,
  Layers,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Terminal,
} from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { useStudioMotion } from "../hooks/useStudioMotion";
import { assetUrl } from "../lib/assets";
import { TrustStrip } from "../components/TrustStrip";
import type { CatalogItem, ProductType } from "../types";

type FilterValue = "all" | ProductType;
type SortValue = "featured" | "price-asc" | "price-desc" | "rating";

const FILTER_TABS: { id: FilterValue; label: string }[] = [
  { id: "all", label: "All" },
  { id: "course", label: "AI Filmmaking Academy" },
  { id: "pdf", label: "PDF Playbooks" },
  { id: "prompt-pack", label: "Google Flow Prompt Packs" },
  { id: "bundle", label: "Studio Bundles" },
];

const SORT_OPTIONS: { id: SortValue; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
  { id: "rating", label: "Top Rated" },
];

const TYPE_META: Record<ProductType, { label: string; icon: typeof Terminal; pillClass: string }> = {
  course: {
    label: "AI Filmmaking Academy",
    icon: BookOpen,
    pillClass: "border-violet-400/30 bg-violet-400/10 text-violet-300",
  },
  pdf: {
    label: "PDF Playbook",
    icon: FileText,
    pillClass: "border-sky-400/30 bg-sky-400/10 text-sky-300",
  },
  "prompt-pack": {
    label: "Google Flow Prompt Pack",
    icon: Terminal,
    pillClass: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  },
  bundle: {
    label: "Studio Bundle",
    icon: Layers,
    pillClass: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  },
};

function isValidFilter(val: string | null): val is FilterValue {
  return val === "all" || val === "course" || val === "pdf" || val === "prompt-pack" || val === "bundle";
}

export function StorePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  const { catalog, cart, addToCart, setInspectedItem, setCheckoutItems, isItemUnlocked } = useStudio();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialType = searchParams.get("type");
  const [filter, setFilter] = useState<FilterValue>(isValidFilter(initialType) ? initialType : "all");
  const [query, setQuery] = useState<string>(() => searchParams.get("q") || "");
  const [sort, setSort] = useState<SortValue>("featured");

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = "Storefront Catalog — Dream CGI";
    }
  }, []);

  useEffect(() => {
    const paramType = searchParams.get("type");
    const nextType: FilterValue = isValidFilter(paramType) ? paramType : "all";
    setFilter(nextType);
  }, [searchParams]);

  const handleFilterChange = (next: FilterValue) => {
    setFilter(next);
    const params = new URLSearchParams(searchParams);
    if (next === "all") {
      params.delete("type");
    } else {
      params.set("type", next);
    }
    setSearchParams(params, { replace: true });
  };

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = catalog.filter((item) => {
      const matchesType = filter === "all" || item.type === filter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q) ||
        (item.categoryLabel || "").toLowerCase().includes(q) ||
        item.highlights.some((h) => h.toLowerCase().includes(q));
      return matchesType && matchesQuery;
    });

    const sorted = [...list];
    if (sort === "price-asc") {
      sorted.sort((a, b) => a.priceInr - b.priceInr);
    } else if (sort === "price-desc") {
      sorted.sort((a, b) => b.priceInr - a.priceInr);
    } else if (sort === "rating") {
      sorted.sort((a, b) => b.rating - a.rating || b.students - a.students);
    }
    return sorted;
  }, [catalog, filter, query, sort]);

  const cartIds = useMemo(() => new Set(cart.map((c) => c.id)), [cart]);

  const countByType = useMemo(() => {
    const counts: Record<FilterValue, number> = {
      all: catalog.length,
      course: 0,
      pdf: 0,
      "prompt-pack": 0,
      bundle: 0,
    };
    for (const item of catalog) {
      counts[item.type] += 1;
    }
    return counts;
  }, [catalog]);

  return (
    <div ref={containerRef} className="organimo-glow pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Hero Header */}
        <div data-motion="hero" className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-10 lg:flex-row lg:items-end">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-[11px] text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>DREAM CGI DIGITAL STOREFRONT</span>
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Studio releases for{" "}
              <span className="font-normal text-amber-300" style={{ fontFamily: "var(--font-script)" }}>
                commercial AI directors
              </span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300">
              Browse AI Filmmaking Academy masterclasses, DRM-free PDF cinematography playbooks, Google Flow prompt
              vaults, and discounted multi-product Studio Bundles. Apply{" "}
              <code className="rounded bg-amber-400/15 px-1.5 py-0.5 font-mono text-xs text-amber-300">DREAM20</code> for
              20% off at checkout.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/pricing"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-xs font-medium text-emerald-200 transition hover:bg-emerald-400/20"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Compare Bundles &amp; Save up to 36%</span>
            </Link>
            <Link
              to="/cart"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-white transition hover:bg-white/10"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-amber-300" />
              <span>Bag ({cart.length})</span>
            </Link>
          </div>
        </div>

        {/* Filter Bar + Search + Sort */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Catalog categories">
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleFilterChange(tab.id)}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition ${
                    active
                      ? "border-white bg-white text-zinc-950"
                      : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                      active ? "bg-zinc-900/15 text-zinc-900" : "bg-white/[0.06] text-zinc-400"
                    }`}
                  >
                    {countByType[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1 sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search courses, PDFs, prompts..."
                aria-label="Search store catalog"
                className="min-h-11 w-full rounded-full border border-white/10 bg-[#0D0E12] py-2 pr-4 pl-10 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
              />
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-zinc-400" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortValue)}
                aria-label="Sort catalog"
                className="min-h-11 w-full rounded-full border border-white/10 bg-[#0D0E12] py-2 pr-8 pl-9 font-mono text-xs text-zinc-200 focus:border-amber-400/50 focus:outline-none sm:w-auto"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {filteredAndSorted.length === 0 ? (
          <div className="studio-card mt-12 rounded-3xl p-12 text-center">
            <Search className="mx-auto h-10 w-10 text-zinc-500" />
            <h2 className="mt-4 text-lg font-semibold text-white">No studio releases matched your search</h2>
            <p className="mt-2 text-xs text-zinc-400">
              Try clearing your filter or search terms to browse all courses, PDFs, prompt vaults, and bundles.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                handleFilterChange("all");
              }}
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-amber-200"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredAndSorted.map((item: CatalogItem) => {
              const meta = TYPE_META[item.type];
              const Icon = meta.icon;
              const inCart = cartIds.has(item.id);
              const unlocked = isItemUnlocked(item.id);
              const isFree = item.priceInr === 0;
              const savingsInr = Math.max(0, item.originalPriceInr - item.priceInr);
              const discountPct =
                item.originalPriceInr > item.priceInr
                  ? Math.round((savingsInr / item.originalPriceInr) * 100)
                  : 0;

              return (
                <article
                  key={item.id}
                  data-motion="reveal"
                  className="studio-card flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1"
                >
                  <div className="min-w-0">
                    {/* Media Header */}
                    <Link
                      to={`/product/${item.slug}`}
                      className="group relative block aspect-[16/9] overflow-hidden border-b border-white/[0.08] bg-[#0D0E12]"
                    >
                      {item.image && (
                        <img
                          src={assetUrl(item.image)}
                          alt={item.title}
                          className="h-full w-full object-cover opacity-75 transition duration-500 group-hover:scale-105 group-hover:opacity-90"
                          loading="lazy"
                        />
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/40 to-transparent" />
                      <div className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent}`} />

                      <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] backdrop-blur-md ${meta.pillClass}`}
                        >
                          <Icon className="h-3 w-3 shrink-0" />
                          <span>{item.categoryLabel || meta.label}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/75 px-2.5 py-1 font-mono text-[11px] text-amber-300 backdrop-blur-md">
                          <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                          {item.rating.toFixed(1)}
                        </span>
                      </div>

                      <div className="absolute inset-x-4 bottom-3 flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-zinc-200">
                          {item.durationOrPages || item.format}
                        </span>
                        {item.type === "bundle" && savingsInr > 0 && (
                          <span className="rounded-full bg-emerald-400 px-2.5 py-0.5 font-mono text-[10px] font-bold text-black">
                            SAVE ₹{savingsInr.toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>
                    </Link>

                    {/* Card Body */}
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-zinc-400">
                        <span>{item.badge}</span>
                        <span>{item.students.toLocaleString("en-IN")} creators</span>
                      </div>

                      <Link to={`/product/${item.slug}`} className="group mt-2.5 block">
                        <h2 className="text-lg font-semibold leading-snug text-white transition group-hover:text-amber-300">
                          {item.title}
                        </h2>
                      </Link>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-300">{item.subtitle}</p>

                      <ul className="mt-4 space-y-1.5">
                        {item.highlights.slice(0, 3).map((hl) => (
                          <li key={hl} className="flex items-start gap-2 text-xs text-zinc-300">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                            <span className="line-clamp-1">{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="border-t border-white/[0.08] bg-black/35 p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-white">
                          {isFree ? "FREE" : `₹${item.priceInr.toLocaleString("en-IN")}`}
                        </span>
                        {item.originalPriceInr > item.priceInr && (
                          <span className="text-xs text-zinc-400 line-through">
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
                      <Link
                        to={`/product/${item.slug}`}
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/30 hover:text-white"
                      >
                        <span>Details</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => setInspectedItem(item)}
                        aria-label={`Quick preview ${item.title}`}
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/30 hover:text-white"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only">Preview</span>
                      </button>

                      {unlocked ? (
                        <Link
                          to="/library"
                          className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-black transition hover:bg-emerald-300"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Open in Library</span>
                        </Link>
                      ) : isFree ? (
                        <button
                          type="button"
                          onClick={() => setCheckoutItems([item])}
                          className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-semibold text-black transition hover:bg-amber-300"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Unlock Free</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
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
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-14">
          <TrustStrip />
        </div>
      </div>
    </div>
  );
}
