import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  FileText,
  Layers,
  ShoppingBag,
  Sparkles,
  Tag,
  Terminal,
  Trash2,
} from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { useStudioMotion } from "../hooks/useStudioMotion";
import { assetUrl } from "../lib/assets";
import { TrustStrip } from "../components/TrustStrip";
import type { ProductType } from "../types";

const TYPE_META: Record<ProductType, { label: string; icon: typeof Terminal }> = {
  course: { label: "AI Filmmaking Academy", icon: BookOpen },
  pdf: { label: "PDF Playbook", icon: FileText },
  "prompt-pack": { label: "Google Flow Prompt Pack", icon: Terminal },
  bundle: { label: "Studio Bundle", icon: Layers },
};

export function CartPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  const navigate = useNavigate();
  const {
    catalog,
    cart,
    coupons,
    couponCode,
    applyCoupon,
    removeFromCart,
    removeOverlappingItemsFromCart,
    clearCart,
    computePricing,
    getBundleOverlapIds,
    setCheckoutItems,
    grabFreeKit,
  } = useStudio();

  const [promoInput, setPromoInput] = useState(couponCode);
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = "Shopping Bag — Dream CGI";
    }
  }, []);

  useEffect(() => {
    setPromoInput(couponCode);
  }, [couponCode]);

  const pricing = computePricing(cart);
  const overlapIds = getBundleOverlapIds(cart);
  const overlappingItems = cart.filter((item) => overlapIds.includes(item.id));
  const overlapSavingsInr = overlappingItems.reduce((sum, item) => sum + item.priceInr, 0);

  const handleApplyPromo = (codeToApply: string) => {
    const clean = codeToApply.trim();
    if (!clean) {
      applyCoupon("");
      setCouponFeedback(null);
      return;
    }
    const matched = applyCoupon(clean);
    if (matched) {
      setPromoInput(matched.code);
      setCouponFeedback(`Applied ${matched.code} (${matched.label})`);
    } else {
      setCouponFeedback("Code not recognized. Try DREAM20 or FLOW10.");
    }
  };

  const handleProceedCheckout = () => {
    setCheckoutItems(null);
    navigate("/checkout");
  };

  return (
    <div ref={containerRef} className="organimo-glow pt-24 pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div data-motion="hero" className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-[11px] text-amber-300">
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>STUDIO SHOPPING BAG</span>
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Review your{" "}
              <span className="font-normal text-amber-300" style={{ fontFamily: "var(--font-script)" }}>
                digital vault
              </span>
            </h1>
          </div>

          <Link
            to="/store"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10"
          >
            <span>Continue Browsing Store</span>
          </Link>
        </div>

        {cart.length === 0 ? (
          <div className="studio-card mt-10 rounded-3xl p-10 text-center sm:p-14">
            <ShoppingBag className="mx-auto h-12 w-12 text-zinc-500" />
            <h2 className="mt-4 text-xl font-semibold text-white">Your Dream CGI bag is empty</h2>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-zinc-400">
              Add an AI Filmmaking Masterclass, searchable PDF playbook, Google Flow Prompt Vault, or save up to 36% with a Studio Bundle.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/store"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-amber-200"
              >
                <span>Explore Storefront</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  grabFreeKit();
                  navigate("/checkout");
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-6 py-2.5 text-xs font-semibold text-amber-300 hover:bg-amber-400/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Unlock Free Starter PDF</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Cart Items List */}
            <div className="min-w-0 space-y-4 lg:col-span-7">
              {/* Bundle Overlap Warning */}
              {overlappingItems.length > 0 && (
                <div
                  role="alert"
                  className="rounded-3xl border border-amber-400/40 bg-amber-400/10 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-amber-200 uppercase">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
                        <span>Bundle Overlap Detected</span>
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">
                        You already have a Studio Bundle in your bag that includes{" "}
                        <strong>{overlappingItems.map((o) => o.title).join(", ")}</strong>. Remove the duplicate
                        standalone items to save{" "}
                        <strong className="text-amber-300">₹{overlapSavingsInr.toLocaleString("en-IN")}</strong>.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={removeOverlappingItemsFromCart}
                      className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-amber-400 px-4 py-2 text-xs font-semibold text-black transition hover:bg-amber-300"
                    >
                      <span>Remove Included Duplicates</span>
                    </button>
                  </div>
                </div>
              )}

              {cart.map((item) => {
                const meta = TYPE_META[item.type];
                const Icon = meta.icon;
                const isOverlap = overlapIds.includes(item.id);
                const fullItem = catalog.find((c) => c.id === item.id) || item;

                return (
                  <div
                    key={item.id}
                    className={`studio-card flex min-w-0 flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center ${
                      isOverlap ? "border-amber-400/40" : ""
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-4">
                      {fullItem.image && (
                        <Link to={`/product/${fullItem.slug}`} className="shrink-0">
                          <img
                            src={assetUrl(fullItem.image)}
                            alt={fullItem.title}
                            className="h-18 w-24 rounded-2xl object-cover"
                            loading="lazy"
                          />
                        </Link>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-amber-300 uppercase">
                            <Icon className="h-3 w-3" />
                            <span>{meta.label}</span>
                          </span>
                          {isOverlap && (
                            <span className="rounded-full bg-amber-400/20 px-2 py-0.5 font-mono text-[10px] text-amber-200">
                              Included in Bundle
                            </span>
                          )}
                        </div>
                        <Link
                          to={`/product/${fullItem.slug}`}
                          className="mt-1 block text-base font-semibold text-white hover:text-amber-300"
                        >
                          {fullItem.title}
                        </Link>
                        <p className="mt-1 text-xs text-zinc-400">{fullItem.durationOrPages || fullItem.format}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <div className="text-right">
                        <p className="text-lg font-bold text-white">
                          {fullItem.priceInr === 0 ? "FREE" : `₹${fullItem.priceInr.toLocaleString("en-IN")}`}
                        </p>
                        {fullItem.originalPriceInr > fullItem.priceInr && (
                          <p className="font-mono text-[11px] text-zinc-500 line-through">
                            ₹{fullItem.originalPriceInr.toLocaleString("en-IN")}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(fullItem.id)}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-zinc-400 transition hover:border-rose-400/40 hover:text-rose-300"
                        aria-label={`Remove ${fullItem.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-zinc-400 underline-offset-4 hover:text-zinc-200 hover:underline"
                >
                  Clear entire bag
                </button>
              </div>
            </div>

            {/* Order Summary Column */}
            <aside className="lg:col-span-5">
              <div className="studio-card space-y-5 rounded-3xl p-6 sm:p-7">
                <h2 className="text-lg font-semibold text-white">Order Summary</h2>

                {/* Promo Code Input */}
                <div>
                  <label htmlFor="cart-coupon" className="mb-1.5 block font-mono text-[11px] text-zinc-400 uppercase">
                    Promo Code
                  </label>
                  <div className="flex gap-2">
                    <div className="relative min-w-0 flex-1">
                      <Tag className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                      <input
                        id="cart-coupon"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="DREAM20 or FLOW10"
                        className="min-h-11 w-full rounded-xl border border-white/10 bg-black/60 py-2 pr-3 pl-9 font-mono text-xs text-white uppercase placeholder:normal-case placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyPromo(promoInput)}
                      className="min-h-11 rounded-xl border border-white/15 bg-white/[0.06] px-4 text-xs font-semibold text-white hover:bg-white/15"
                    >
                      Apply
                    </button>
                  </div>

                  {/* Quick-apply coupons */}
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {coupons.map((c) => {
                      const active = pricing.appliedCoupon?.code === c.code;
                      return (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleApplyPromo(c.code)}
                          className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition ${
                            active
                              ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-300"
                              : "border-amber-400/25 bg-amber-400/10 text-amber-300 hover:bg-amber-400/20"
                          }`}
                        >
                          {active ? `✓ ${c.code}` : `Use ${c.code} (-${c.discountPercent}%)`}
                        </button>
                      );
                    })}
                  </div>

                  {couponFeedback && (
                    <p
                      className={`mt-2 font-mono text-[11px] ${
                        pricing.appliedCoupon ? "text-emerald-300" : "text-amber-300"
                      }`}
                    >
                      {couponFeedback}
                    </p>
                  )}
                </div>

                {/* Totals */}
                <div className="space-y-2.5 border-t border-white/[0.08] pt-4 text-xs">
                  <div className="flex justify-between text-zinc-300">
                    <span>Subtotal ({cart.length} item{cart.length > 1 ? "s" : ""})</span>
                    <span>₹{pricing.subtotalInr.toLocaleString("en-IN")}</span>
                  </div>
                  {pricing.discountInr > 0 && (
                    <div className="flex justify-between text-emerald-300">
                      <span>Discount ({pricing.appliedCoupon?.code})</span>
                      <span>-₹{pricing.discountInr.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-white/[0.08] pt-3 text-lg font-bold text-white">
                    <span>Total (INR)</span>
                    <span>
                      {pricing.totalInr === 0 ? "FREE" : `₹${pricing.totalInr.toLocaleString("en-IN")}`}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleProceedCheckout}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <div className="border-t border-white/[0.08] pt-4">
                  <TrustStrip compact />
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
