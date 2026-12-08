import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Lock,
  ShoppingBag,
  Sparkles,
  Star,
  Terminal,
  Unlock,
  Users,
} from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { useStudioMotion } from "../hooks/useStudioMotion";
import { assetUrl } from "../lib/assets";
import { TrustStrip } from "../components/TrustStrip";
import type { CatalogItem, ProductType } from "../types";

const TYPE_LABELS: Record<ProductType, string> = {
  course: "AI Filmmaking Academy",
  pdf: "PDF Playbook",
  "prompt-pack": "Google Flow Prompt Pack",
  bundle: "Studio Bundle",
};

export function ProductDetailPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    catalog,
    cart,
    addToCart,
    setCheckoutItems,
    isItemUnlocked,
    isBundleUnlocked,
  } = useStudio();

  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const item = useMemo(
    () => catalog.find((c) => c.slug === slug || c.id === slug),
    [catalog, slug]
  );

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = item ? `${item.title} — Dream CGI` : "Product Not Found — Dream CGI";
    }
  }, [item]);

  const bundleChildren = useMemo(() => {
    if (!item || item.type !== "bundle" || !item.bundleItemIds?.length) return [];
    return item.bundleItemIds
      .map((childId) => catalog.find((c) => c.id === childId))
      .filter((c): c is CatalogItem => Boolean(c));
  }, [catalog, item]);

  const relatedItems = useMemo(() => {
    if (!item) return [];
    return catalog.filter((c) => c.id !== item.id).slice(0, 3);
  }, [catalog, item]);

  if (!item) {
    return (
      <div className="pt-28 pb-24">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <div className="studio-card rounded-3xl p-10">
            <p className="font-mono text-xs text-amber-300 uppercase">404 · Catalog Item</p>
            <h1 className="mt-3 text-2xl font-semibold text-white">Studio product not found</h1>
            <p className="mt-2 text-xs text-zinc-400">
              That course, playbook, or prompt pack may have moved. Browse the full Dream CGI catalog below.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/store"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-amber-200"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Store</span>
              </Link>
              <Link
                to="/"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium text-zinc-200 hover:bg-white/10"
              >
                <span>Studio Home</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const unlockedHandle = isItemUnlocked(item.id);
  const unlocked = item.type === "bundle" ? isBundleUnlocked(item) : Boolean(unlockedHandle);
  const inCart = cart.some((c) => c.id === item.id);
  const isFree = item.priceInr === 0;
  const savingsInr = Math.max(0, item.originalPriceInr - item.priceInr);
  const discountPct =
    item.originalPriceInr > item.priceInr
      ? Math.round((savingsInr / item.originalPriceInr) * 100)
      : 0;
  const bundleStandaloneTotal = bundleChildren.reduce((sum, c) => sum + c.priceInr, 0);

  const handleCopyPrompt = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(item.previewPrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleBuyNow = () => {
    setCheckoutItems([item]);
    navigate("/checkout");
  };

  return (
    <div ref={containerRef} className="organimo-glow pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-mono text-xs text-zinc-400">
          <Link to="/" className="hover:text-white">
            Studio
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
          <Link to="/store" className="hover:text-white">
            Store
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
          <span className="text-amber-300">{item.categoryLabel || TYPE_LABELS[item.type]}</span>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          {/* Left Editorial Column */}
          <div className="min-w-0 space-y-8 lg:col-span-8">
            {/* Hero Visual */}
            <div data-motion="hero" className="studio-card overflow-hidden rounded-3xl">
              <div className="relative aspect-[16/9] overflow-hidden border-b border-white/[0.08] bg-[#0D0E12]">
                {item.image && (
                  <img
                    src={assetUrl(item.image)}
                    alt={item.title}
                    className="h-full w-full object-cover opacity-85"
                  />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/35 to-transparent" />
                <div className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent}`} />

                <div className="absolute inset-x-5 top-5 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-white/15 bg-black/75 px-3 py-1 font-mono text-[11px] text-amber-300 backdrop-blur-md">
                    {item.badge}
                  </span>
                  {unlocked && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 font-mono text-[11px] text-emerald-200 backdrop-blur-md">
                      <Unlock className="h-3.5 w-3.5" />
                      <span>UNLOCKED IN LIBRARY</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-zinc-300">
                  <span className="inline-flex items-center gap-1 text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-amber-300" />
                    {item.rating.toFixed(1)} rating
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-sky-300" />
                    {item.students.toLocaleString("en-IN")} filmmakers
                  </span>
                  <span className="text-zinc-400">{item.durationOrPages || item.format}</span>
                </div>

                <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white sm:text-4xl">
                  {item.title}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">{item.subtitle}</p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-zinc-200">
                    {item.format}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-emerald-300">
                    100% Commercial Client License
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-sky-300">
                    Instant PDF + JSON Vault Delivery
                  </span>
                </div>
              </div>
            </div>

            {/* Bundle Breakdown (for bundle products) */}
            {item.type === "bundle" && bundleChildren.length > 0 && (
              <section data-motion="reveal" className="studio-card rounded-3xl p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                  <div>
                    <p className="font-mono text-xs text-emerald-300 uppercase">Included Studio Releases</p>
                    <h2 className="mt-1 text-xl font-semibold text-white">
                      {bundleChildren.length} Products Unlocked Separately in Your Library
                    </h2>
                  </div>
                  {bundleStandaloneTotal > item.priceInr && (
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono text-xs text-emerald-300">
                      Standalone Value: ₹{bundleStandaloneTotal.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>

                <div className="mt-5 space-y-3">
                  {bundleChildren.map((child) => (
                    <Link
                      key={child.id}
                      to={`/product/${child.slug}`}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-black/45 p-4 transition hover:border-amber-400/40"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        {child.image && (
                          <img
                            src={assetUrl(child.image)}
                            alt={child.title}
                            className="h-14 w-20 shrink-0 rounded-xl object-cover"
                            loading="lazy"
                          />
                        )}
                        <div className="min-w-0">
                          <span className="font-mono text-[10px] text-amber-300 uppercase">
                            {TYPE_LABELS[child.type]}
                          </span>
                          <p className="truncate text-sm font-semibold text-white">{child.title}</p>
                          <p className="text-xs text-zinc-400">{child.durationOrPages || child.format}</p>
                        </div>
                      </div>
                      <div className="text-right font-mono text-xs">
                        <span className="text-zinc-400 line-through">
                          ₹{child.priceInr.toLocaleString("en-IN")}
                        </span>
                        <span className="ml-2 font-semibold text-emerald-300">INCLUDED</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Highlights & Deliverables */}
            <section data-motion="reveal" className="grid gap-6 md:grid-cols-2">
              <div className="studio-card rounded-3xl p-6">
                <p className="font-mono text-xs text-amber-300 uppercase">What You Master</p>
                <h2 className="mt-1 text-lg font-semibold text-white">Studio Highlights</h2>
                <ul className="mt-4 space-y-3">
                  {item.highlights.map((hl) => (
                    <li key={hl} className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-200">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="studio-card rounded-3xl p-6">
                <p className="font-mono text-xs text-sky-300 uppercase">Instant Digital Vault</p>
                <h2 className="mt-1 text-lg font-semibold text-white">Included Deliverables</h2>
                <ul className="mt-4 space-y-3">
                  {(item.deliverables && item.deliverables.length > 0
                    ? item.deliverables
                    : [
                        item.format,
                        `${item.unlockedPromptCount || 1}+ annotated Google Flow prompt recipes`,
                        "DRM-free searchable PDF + JSON prompt export",
                        "100% commercial client project license",
                      ]
                  ).map((deliv) => (
                    <li key={deliv} className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-200">
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                      <span>{deliv}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Interactive Preview Prompt */}
            <section data-motion="reveal" className="studio-card rounded-3xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-amber-300 uppercase">Interactive Google Flow Sample</p>
                  <h2 className="mt-1 text-lg font-semibold text-white">Preview Shot Blueprint</h2>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-white transition hover:border-amber-400/50"
                >
                  {copiedPrompt ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-amber-300" />}
                  <span>{copiedPrompt ? "Copied Sample" : "Copy Sample Prompt"}</span>
                </button>
              </div>
              <div className="mt-4 rounded-2xl border border-white/10 bg-black/70 p-4 font-mono text-xs leading-relaxed break-words text-zinc-200">
                {item.previewPrompt}
              </div>
              {!isFree && (
                <p className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-400">
                  <Lock className="h-3 w-3 text-amber-300" />
                  <span>Full JSON Vault &amp; DRM-free PDF unlock immediately in My Library after checkout.</span>
                </p>
              )}
            </section>

            {/* Sample Chapters / Syllabus Preview */}
            {item.sampleChapters && item.sampleChapters.length > 0 && (
              <section data-motion="reveal" className="space-y-4">
                <div>
                  <p className="font-mono text-xs text-sky-300 uppercase">Editorial Excerpts</p>
                  <h2 className="mt-1 text-xl font-semibold text-white">Sample Chapters &amp; Breakdowns</h2>
                </div>
                {item.sampleChapters.map((chap) => (
                  <article key={chap.chapter} className="studio-card rounded-3xl p-6">
                    <div className="flex items-center gap-2 font-mono text-xs text-amber-300">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{chap.chapter}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-white">{chap.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">{chap.excerpt}</p>
                    <div className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-3.5 text-xs text-emerald-200">
                      <strong>Director Takeaway:</strong> {chap.keyTakeaway}
                    </div>
                  </article>
                ))}
              </section>
            )}
          </div>

          {/* Right Sticky Conversion Box */}
          <aside className="lg:col-span-4">
            <div className="studio-card space-y-5 rounded-3xl p-6 lg:sticky lg:top-24">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] text-zinc-400 uppercase">One-Time Studio License</p>
                  <div className="mt-1 flex items-baseline gap-2.5">
                    <span className="text-3xl font-bold text-white">
                      {isFree ? "FREE" : `₹${item.priceInr.toLocaleString("en-IN")}`}
                    </span>
                    {item.originalPriceInr > item.priceInr && (
                      <span className="text-sm text-zinc-400 line-through">
                        ₹{item.originalPriceInr.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                </div>
                {discountPct > 0 && (
                  <span className="rounded-full bg-emerald-400/15 px-3 py-1 font-mono text-xs font-semibold text-emerald-300">
                    {isFree ? "FREE KIT" : `SAVE ${discountPct}%`}
                  </span>
                )}
              </div>

              {!isFree && (
                <div className="rounded-2xl border border-amber-400/25 bg-amber-400/10 p-3.5 text-xs text-amber-200">
                  Use code <code className="font-mono font-bold text-white">DREAM20</code> at checkout for an extra{" "}
                  <strong>20% off</strong>.
                </div>
              )}

              <div className="space-y-3">
                {unlocked ? (
                  <>
                    <Link
                      to="/library"
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-emerald-400 px-5 py-3 text-xs font-semibold text-black transition hover:bg-emerald-300"
                    >
                      <Unlock className="h-4 w-4" />
                      <span>Open in My Library</span>
                    </Link>
                    {unlockedHandle?.pdfUrl && (
                      <a
                        href={unlockedHandle.pdfUrl}
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10"
                      >
                        <Download className="h-4 w-4 text-sky-300" />
                        <span>Download PDF Directly</span>
                      </a>
                    )}
                  </>
                ) : isFree ? (
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-amber-400 px-5 py-3 text-xs font-semibold text-black transition hover:bg-amber-300"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Unlock &amp; Download Free</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleBuyNow}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200"
                    >
                      <span>Buy Now · Instant Unlock</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    {inCart ? (
                      <Link
                        to="/cart"
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-5 py-3 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                      >
                        <Check className="h-4 w-4" />
                        <span>Added to Bag · View Cart</span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addToCart(item)}
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10"
                      >
                        <ShoppingBag className="h-4 w-4 text-amber-300" />
                        <span>Add to Bag</span>
                      </button>
                    )}
                  </>
                )}
              </div>

              <div className="border-t border-white/[0.08] pt-4">
                <TrustStrip compact />
              </div>
            </div>
          </aside>
        </div>

        {/* Related Releases */}
        {relatedItems.length > 0 && (
          <section className="mt-20 border-t border-white/[0.08] pt-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-amber-300 uppercase">Continue Exploring</p>
                <h2 className="mt-1 text-2xl font-semibold text-white">Related Studio Releases</h2>
              </div>
              <Link to="/store" className="text-xs font-medium text-sky-300 hover:text-sky-200">
                View All Releases →
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {relatedItems.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/product/${rel.slug}`}
                  className="studio-card group flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl p-5 transition hover:-translate-y-1"
                >
                  <div>
                    <span className="font-mono text-[10px] text-amber-300 uppercase">
                      {rel.categoryLabel || TYPE_LABELS[rel.type]}
                    </span>
                    <h3 className="mt-2 text-base font-semibold text-white transition group-hover:text-amber-300">
                      {rel.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-zinc-400">{rel.subtitle}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-4 font-mono text-xs">
                    <span className="font-bold text-white">
                      {rel.priceInr === 0 ? "FREE" : `₹${rel.priceInr.toLocaleString("en-IN")}`}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sky-300">
                      <span>Inspect</span>
                      <Terminal className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
