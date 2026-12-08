import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, Check, Download, FileText, ShoppingBag, Sparkles } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { useStudioMotion } from "../hooks/useStudioMotion";
import { assetUrl } from "../lib/assets";
import { TrustStrip } from "../components/TrustStrip";

export function PlaybooksPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  const navigate = useNavigate();
  const { catalog, cart, addToCart, setCheckoutItems, isItemUnlocked } = useStudio();
  const pdfBooks = catalog.filter(
    (item) => item.type === "pdf" || (item.sampleChapters && item.sampleChapters.length > 0 && item.type !== "bundle")
  );
  const [selectedId, setSelectedId] = useState<string>(pdfBooks[1]?.id || pdfBooks[0]?.id || "");
  const [fontScale, setFontScale] = useState<"sm" | "md" | "lg">("md");

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = "PDF Playbooks & Sample Reader — Dream CGI";
    }
  }, []);

  const selectedBook = pdfBooks.find((b) => b.id === selectedId) || pdfBooks[0];
  if (!selectedBook) return null;

  const unlocked = isItemUnlocked(selectedBook.id);
  const inCart = cart.some((c) => c.id === selectedBook.id);
  const isFree = selectedBook.priceInr === 0;

  return (
    <div ref={containerRef} className="organimo-glow pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-motion="hero" className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 font-mono text-[11px] text-sky-300">
              <FileText className="h-3.5 w-3.5" />
              <span>PDF PLAYBOOKS &amp; SAMPLE READER</span>
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Read real sample chapters{" "}
              <span className="font-normal text-sky-300" style={{ fontFamily: "var(--font-script)" }}>
                before you download
              </span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-zinc-300">
              Every Dream CGI playbook is delivered as a DRM-free searchable PDF with camera matrices, Kelvin lighting
              tables, and Google Flow continuity workflows.
            </p>
          </div>
          <Link
            to="/store?type=pdf"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10"
          >
            <span>All PDF Releases</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Playbook Selector */}
          <div className="min-w-0 space-y-3 lg:col-span-4">
            {pdfBooks.map((book) => {
              const active = book.id === selectedBook.id;
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => setSelectedId(book.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    active
                      ? "border-sky-400/50 bg-sky-400/10"
                      : "border-white/[0.08] bg-white/[0.02] hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400">
                    <span>{book.badge}</span>
                    <span className="text-white">{book.priceInr === 0 ? "FREE" : `₹${book.priceInr}`}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-white">{book.title}</p>
                </button>
              );
            })}
          </div>

          {/* Editorial Reader */}
          <div className="studio-card min-w-0 rounded-3xl p-6 sm:p-8 lg:col-span-8">
            {selectedBook.image && (
              <div className="relative mb-6 aspect-[21/9] overflow-hidden rounded-2xl border border-white/[0.08]">
                <img
                  src={assetUrl(selectedBook.image)}
                  alt={selectedBook.title}
                  className="h-full w-full object-cover opacity-80"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-transparent" />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
              <div className="min-w-0">
                <span className="font-mono text-xs text-sky-300 uppercase">{selectedBook.format}</span>
                <h2 className="mt-1 text-2xl font-semibold text-white">{selectedBook.title}</h2>
              </div>

              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/50 p-1">
                {(["sm", "md", "lg"] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setFontScale(sz)}
                    className={`rounded-full px-2.5 py-1 font-mono text-[11px] uppercase ${
                      fontScale === sz ? "bg-white text-black" : "text-zinc-400"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-6">
              {(selectedBook.sampleChapters || []).map((chap) => (
                <article key={chap.chapter} className="rounded-2xl border border-white/[0.08] bg-black/60 p-6">
                  <div className="flex items-center gap-2 font-mono text-xs text-amber-300">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{chap.chapter}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-semibold text-white">{chap.title}</h3>
                  <p
                    className={`mt-3 leading-relaxed text-zinc-200 ${
                      fontScale === "sm" ? "text-xs" : fontScale === "lg" ? "text-base" : "text-sm"
                    }`}
                  >
                    {chap.excerpt}
                  </p>
                  <div className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-3.5 text-xs text-emerald-200">
                    <strong>Director Takeaway:</strong> {chap.keyTakeaway}
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
              <div>
                <p className="text-xs text-zinc-400">Instant DRM-Free PDF Download</p>
                <p className="text-2xl font-bold text-white">
                  {isFree ? "FREE" : `₹${selectedBook.priceInr.toLocaleString("en-IN")}`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={`/product/${selectedBook.slug}`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/15 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:bg-white/10"
                >
                  <span>Full Specs</span>
                </Link>

                {unlocked ? (
                  <a
                    href={unlocked.pdfUrl}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-xs font-semibold text-black hover:bg-emerald-300"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download Full PDF Now</span>
                  </a>
                ) : isFree ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutItems([selectedBook]);
                      navigate("/checkout");
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-xs font-semibold text-black hover:bg-amber-300"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Unlock &amp; Download Free PDF</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => addToCart(selectedBook)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-semibold text-black hover:bg-amber-200"
                  >
                    {inCart ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                    <span>{inCart ? "Added to Bag" : "Add Full PDF to Bag"}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14">
          <TrustStrip />
        </div>
      </div>
    </div>
  );
}
