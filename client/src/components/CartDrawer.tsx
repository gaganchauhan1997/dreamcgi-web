import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Layers,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useStudio } from "../context/StudioContext";
import type { CatalogItem, CouponInfo, ProductType } from "../types";

export interface CartDrawerProps {
  open: boolean;
  items: CatalogItem[];
  couponCode: string;
  coupons: CouponInfo[];
  onClose: () => void;
  onRemoveItem: (id: string) => void;
  onChangeCoupon: (code: string) => void;
  onProceedCheckout: () => void;
}

const TYPE_LABEL: Record<ProductType, string> = {
  "prompt-pack": "Prompt Pack",
  pdf: "PDF Playbook",
  course: "Academy Course",
  bundle: "Studio Bundle",
};

export function CartDrawer({
  open,
  items,
  couponCode,
  coupons,
  onClose,
  onRemoveItem,
  onChangeCoupon,
  onProceedCheckout,
}: CartDrawerProps) {
  const {
    computePricing,
    getBundleOverlapIds,
    removeOverlappingItemsFromCart,
    applyCoupon,
  } = useStudio();

  const [couponDraft, setCouponDraft] = useState(couponCode);
  const [couponError, setCouponError] = useState<string | null>(null);

  useEffect(() => {
    setCouponDraft(couponCode);
  }, [couponCode]);

  if (!open) return null;

  const { subtotalInr, discountInr, totalInr, appliedCoupon } = computePricing(items, couponCode);
  const overlapIds = getBundleOverlapIds(items);
  const overlapSet = new Set(overlapIds);

  const handleApplyCode = (rawCode: string) => {
    const trimmed = rawCode.trim().toUpperCase();
    if (!trimmed) {
      setCouponError(null);
      setCouponDraft("");
      applyCoupon("");
      onChangeCoupon("");
      return;
    }
    const matched =
      applyCoupon(trimmed) ||
      coupons.find((c) => c.code.toUpperCase() === trimmed) ||
      null;
    if (matched) {
      setCouponError(null);
      setCouponDraft(matched.code);
      onChangeCoupon(matched.code);
    } else {
      setCouponError(`Code "${trimmed}" is not valid. Try DREAM20 or FLOW10.`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Studio Shopping Bag"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0b0b0e] p-5 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4.5 w-4.5 text-amber-300" />
            <h3 className="text-base font-semibold text-white">Studio Bag ({items.length})</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-zinc-300 transition hover:bg-white/10 hover:text-white"
            aria-label="Close bag"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-zinc-700" />
              <p className="mt-3 text-sm font-medium text-zinc-200">Your Dream CGI bag is empty</p>
              <p className="mt-1 max-w-xs text-xs text-zinc-400">
                Explore Academy courses, DRM-free PDF playbooks, Google Flow prompt packs, or
                discounted Studio Bundles.
              </p>
              <Link
                to="/store"
                onClick={onClose}
                className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200"
              >
                <span>Browse Store Catalog</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <>
              {overlapIds.length > 0 && (
                <div className="rounded-2xl border border-amber-400/35 bg-amber-400/10 p-3.5">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-amber-200">
                        Bundle overlap detected ({overlapIds.length} item
                        {overlapIds.length > 1 ? "s" : ""})
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-zinc-300">
                        You already have a Studio Bundle in your bag that unlocks{" "}
                        {overlapIds.length > 1 ? "these items" : "this item"}. Remove duplicates to
                        avoid paying twice.
                      </p>
                      <button
                        type="button"
                        onClick={removeOverlappingItemsFromCart}
                        className="mt-2.5 inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1.5 text-[11px] font-semibold text-black transition hover:bg-amber-300"
                      >
                        <Layers className="h-3 w-3" />
                        <span>Remove Included Duplicates</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {items.map((item) => {
                const isOverlapping = overlapSet.has(item.id);
                return (
                  <div
                    key={item.id}
                    className={`flex items-start justify-between gap-3 rounded-2xl border p-4 ${
                      isOverlapping
                        ? "border-amber-400/35 bg-amber-400/[0.05]"
                        : "border-white/[0.08] bg-white/[0.03]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] text-amber-300 uppercase">
                          {TYPE_LABEL[item.type]}
                        </span>
                        {isOverlapping && (
                          <span className="rounded-full bg-amber-400/20 px-2 py-0.5 font-mono text-[9px] text-amber-200 uppercase">
                            Included in Bundle
                          </span>
                        )}
                      </div>
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={onClose}
                        className="mt-1 block text-sm font-medium text-white transition hover:text-amber-200"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-1 font-mono text-xs text-zinc-300">
                        {item.priceInr === 0 ? "FREE" : `₹${item.priceInr.toLocaleString("en-IN")}`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-rose-400"
                      aria-label={`Remove ${item.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="mt-4 border-t border-white/[0.08] pt-4">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={couponDraft}
                  onChange={(e) => {
                    setCouponDraft(e.target.value);
                    setCouponError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleApplyCode(couponDraft);
                    }
                  }}
                  placeholder="Promo code (DREAM20 / FLOW10)"
                  aria-label="Coupon code"
                  className="min-h-[42px] w-full rounded-xl border border-white/12 bg-black/60 py-2 pr-3 pl-9 font-mono text-xs text-white uppercase placeholder:normal-case placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => handleApplyCode(couponDraft)}
                className="min-h-[42px] rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                Apply
              </button>
            </div>

            {/* Quick promo chips */}
            {!appliedCoupon && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {coupons.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleApplyCode(c.code)}
                    className="inline-flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-1 font-mono text-[10px] font-medium text-amber-300 transition hover:bg-amber-400/20"
                  >
                    <Sparkles className="h-2.5 w-2.5" />
                    <span>
                      {c.code} (-{c.discountPercent}%)
                    </span>
                  </button>
                ))}
              </div>
            )}

            {couponError && <p className="mt-2 text-[11px] text-rose-400">{couponError}</p>}

            {appliedCoupon && (
              <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-emerald-400">
                <span>
                  ✓ {appliedCoupon.code} applied ({appliedCoupon.label})
                </span>
                <button
                  type="button"
                  onClick={() => handleApplyCode("")}
                  className="text-zinc-400 underline hover:text-white"
                >
                  Remove
                </button>
              </div>
            )}

            <div className="mt-4 space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>₹{subtotalInr.toLocaleString("en-IN")}</span>
              </div>
              {discountInr > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Promo Discount</span>
                  <span>-₹{discountInr.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-white/[0.06] pt-2 text-base font-semibold text-white">
                <span>Total (INR)</span>
                <span>{totalInr === 0 ? "FREE" : `₹${totalInr.toLocaleString("en-IN")}`}</span>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={onProceedCheckout}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200"
              >
                <span>{totalInr === 0 ? "Unlock Free Download" : "Quick Razorpay Checkout"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/cart"
                  onClick={onClose}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-white/12 bg-white/[0.03] px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/25 hover:text-white"
                >
                  View Full Bag
                </Link>
                <Link
                  to="/checkout"
                  onClick={onClose}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs font-medium text-amber-200 transition hover:bg-amber-400/20"
                >
                  Full Checkout Page
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CartDrawer;
