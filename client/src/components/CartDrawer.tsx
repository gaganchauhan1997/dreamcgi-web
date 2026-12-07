import { ArrowRight, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import type { CatalogItem, CouponInfo } from "../types";

interface CartDrawerProps {
  open: boolean;
  items: CatalogItem[];
  couponCode: string;
  coupons: CouponInfo[];
  onClose: () => void;
  onRemoveItem: (id: string) => void;
  onChangeCoupon: (code: string) => void;
  onProceedCheckout: () => void;
}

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
  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.priceInr, 0);
  const matchedCoupon = coupons.find((c) => c.code.toUpperCase() === couponCode.trim().toUpperCase());
  const discount = matchedCoupon ? Math.round((subtotal * matchedCoupon.discountPercent) / 100) : 0;
  const total = Math.max(0, subtotal - discount);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0b0b0e] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4.5 w-4.5 text-amber-300" />
            <h3 className="text-base font-semibold text-white">Studio Bag ({items.length})</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-zinc-400 hover:bg-white/10 hover:text-white"
            aria-label="Close bag"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex-1 space-y-3 overflow-y-auto pr-1">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-zinc-700" />
              <p className="mt-3 text-sm font-medium text-zinc-300">Your Dream CGI bag is empty</p>
              <p className="mt-1 text-xs text-zinc-500">Add a Google Flow prompt pack, PDF guide, or Masterclass.</p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4"
              >
                <div>
                  <span className="font-mono text-[10px] text-amber-300 uppercase">{item.type}</span>
                  <p className="mt-1 text-sm font-medium text-white">{item.title}</p>
                  <p className="mt-1 font-mono text-xs text-zinc-400">
                    {item.priceInr === 0 ? "FREE" : `₹${item.priceInr.toLocaleString("en-IN")}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  className="rounded-lg p-1.5 text-zinc-500 hover:bg-white/10 hover:text-rose-400"
                  aria-label={`Remove ${item.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="mt-4 border-t border-white/[0.08] pt-4">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => onChangeCoupon(e.target.value)}
                  placeholder="Promo code (try DREAM20)"
                  aria-label="Coupon code"
                  className="w-full rounded-xl border border-white/10 bg-black/60 py-2 pr-3 pl-9 font-mono text-xs text-white uppercase placeholder:normal-case placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
                />
              </div>
              {!matchedCoupon && (
                <button
                  type="button"
                  onClick={() => onChangeCoupon("DREAM20")}
                  className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 font-mono text-[11px] font-medium text-amber-300 hover:bg-amber-400/20"
                >
                  Apply DREAM20
                </button>
              )}
            </div>

            {matchedCoupon && (
              <p className="mt-2 font-mono text-[11px] text-emerald-400">
                ✓ {matchedCoupon.code} applied ({matchedCoupon.label})
              </p>
            )}

            <div className="mt-4 space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount</span>
                  <span>-₹{discount.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-white/[0.06] pt-2 text-base font-semibold text-white">
                <span>Total (INR)</span>
                <span>{total === 0 ? "FREE" : `₹${total.toLocaleString("en-IN")}`}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedCheckout}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200"
            >
              <span>{total === 0 ? "Unlock Free Download" : "Pay via Razorpay"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
