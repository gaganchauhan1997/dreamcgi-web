import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Check,
  Layers,
  Lock,
  ShoppingBag,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { useStudio } from "../context/StudioContext";
import type { CatalogItem } from "../types";
import { assetUrl } from "../lib/assets";

export interface ProductModalProps {
  item: CatalogItem | null;
  inCart: boolean;
  onClose: () => void;
  onAddToCart: (item: CatalogItem) => void;
  onQuickCheckout: (item: CatalogItem) => void;
}

export function ProductModal({
  item,
  inCart,
  onClose,
  onAddToCart,
  onQuickCheckout,
}: ProductModalProps) {
  const { catalog } = useStudio();

  if (!item) return null;
  const isFree = item.priceInr === 0;
  const bundleChildren =
    item.type === "bundle" && item.bundleItemIds?.length
      ? item.bundleItemIds
          .map((id) => catalog.find((c) => c.id === id))
          .filter((c): c is CatalogItem => Boolean(c))
      : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <div className="studio-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-black/70 text-zinc-200 transition hover:bg-white/15"
          aria-label="Close product preview"
        >
          <X className="h-4 w-4" />
        </button>

        {item.image && (
          <div className="relative mb-5 h-36 overflow-hidden rounded-2xl border border-white/10 bg-zinc-950">
            <img
              src={assetUrl(item.image)}
              alt={item.title}
              className="h-full w-full object-cover opacity-55"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0E12] via-[#0D0E12]/40 to-transparent" />
            <div
              className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent}`}
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pr-10">
          <span className="inline-block rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-[11px] text-amber-300">
            {item.badge}
          </span>
          {item.durationOrPages && (
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-zinc-300">
              {item.durationOrPages}
            </span>
          )}
        </div>

        <h3 className="mt-3 text-2xl font-semibold text-white">{item.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">{item.subtitle}</p>

        <div className="mt-4 flex flex-wrap items-center gap-4 font-mono text-xs text-zinc-300">
          <span className="inline-flex items-center gap-1 text-amber-300">
            <Star className="h-3.5 w-3.5 fill-amber-300" /> {item.rating.toFixed(1)} rating
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-sky-300" />{" "}
            {item.students.toLocaleString("en-IN")} creators
          </span>
          <span className="text-zinc-400">{item.format}</span>
        </div>

        {bundleChildren.length > 0 && (
          <div className="mt-6 rounded-2xl border border-amber-400/25 bg-amber-400/[0.06] p-4">
            <p className="flex items-center gap-1.5 font-mono text-[11px] text-amber-300 uppercase">
              <Layers className="h-3.5 w-3.5" />
              <span>Includes All {bundleChildren.length} Releases</span>
            </p>
            <ul className="mt-2.5 space-y-1.5">
              {bundleChildren.map((child) => (
                <li
                  key={child.id}
                  className="flex items-center justify-between gap-2 text-xs text-zinc-200"
                >
                  <span className="truncate">{child.title}</span>
                  <span className="shrink-0 font-mono text-[11px] text-zinc-400">
                    ₹{child.priceInr.toLocaleString("en-IN")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 space-y-2.5">
          <p className="font-mono text-[11px] text-zinc-400 uppercase">
            Inside This Studio Edition
          </p>
          {item.highlights.map((hl) => (
            <div
              key={hl}
              className="flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-xs text-zinc-200"
            >
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>{hl}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-black/70 p-4">
          <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
            <span>SAMPLE PROMPT BLUEPRINT</span>
            {!isFree && (
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Lock className="h-3 w-3" /> {item.unlockedPromptCount || 1}+ Vault Prompts + PDF
              </span>
            )}
          </div>
          <p className="mt-2 font-mono text-xs leading-relaxed text-zinc-200">
            {item.previewPrompt}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
          <div>
            <span className="text-2xl font-bold text-white">
              {isFree ? "FREE" : `₹${item.priceInr.toLocaleString("en-IN")}`}
            </span>
            {item.originalPriceInr > item.priceInr && (
              <span className="ml-2 text-xs text-zinc-500 line-through">
                ₹{item.originalPriceInr.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={`/product/${item.slug}`}
              onClick={onClose}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/30 hover:text-white"
            >
              <span>Full Page</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            {!isFree && !inCart && (
              <button
                type="button"
                onClick={() => {
                  onAddToCart(item);
                  onClose();
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-white transition hover:bg-white/10"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Add to Bag</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onQuickCheckout(item);
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isFree ? "Unlock & Download Free" : "Buy Now with Razorpay"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductModal;
