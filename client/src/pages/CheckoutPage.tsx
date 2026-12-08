import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Check,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
} from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { useStudioMotion } from "../hooks/useStudioMotion";
import { TrustStrip } from "../components/TrustStrip";
import { buildStaticOrderRecord, isJsonContentType } from "../lib/staticCheckout";
import type { PaymentMethod, SavedOrderRecord } from "../types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PAYMENT_OPTIONS: {
  id: Exclude<PaymentMethod, "free" | "razorpay">;
  label: string;
  detail: string;
  icon: typeof Smartphone;
}[] = [
  {
    id: "upi",
    label: "UPI Instant Pay",
    detail: "Google Pay · PhonePe · Paytm · BHIM",
    icon: Smartphone,
  },
  {
    id: "card",
    label: "Credit / Debit Card",
    detail: "Visa · Mastercard · RuPay · Amex",
    icon: CreditCard,
  },
  {
    id: "netbanking",
    label: "NetBanking",
    detail: "HDFC · ICICI · SBI · Axis · Kotak",
    icon: Building2,
  },
];

export function CheckoutPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  const navigate = useNavigate();
  const {
    catalog,
    cart,
    coupons,
    couponCode,
    applyCoupon,
    checkoutItems,
    setCheckoutItems,
    clearCart,
    computePricing,
    getBundleOverlapIds,
    removeOverlappingItemsFromCart,
    saveUnlockedOrder,
    grabFreeKit,
  } = useStudio();

  const isCheckingOutCart = !(checkoutItems && checkoutItems.length > 0);
  const activeItems = useMemo(
    () => (checkoutItems && checkoutItems.length > 0 ? checkoutItems : cart),
    [checkoutItems, cart]
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [promoInput, setPromoInput] = useState(couponCode);
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewOrder, setPreviewOrder] = useState<{
    orderId: string;
    totalInr: number;
    paymentMethod: "upi" | "card" | "netbanking";
    staticMode?: boolean;
  } | null>(null);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = "Razorpay Checkout — Dream CGI";
    }
  }, []);

  useEffect(() => {
    setPromoInput(couponCode);
  }, [couponCode]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    fetch("/api/config")
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (cfg && typeof cfg.razorpayConfigured === "boolean") {
          setRazorpayConfigured(cfg.razorpayConfigured);
        }
      })
      .catch(() => {
        // Default to preview simulation when offline
      });
  }, []);

  const pricing = computePricing(activeItems);
  const overlapIds = isCheckingOutCart ? getBundleOverlapIds(activeItems) : [];

  const handleApplyCoupon = (code: string) => {
    const matched = applyCoupon(code);
    if (matched) {
      setPromoInput(matched.code);
      setError(null);
    } else if (code.trim()) {
      setError("Promo code not recognized. Try DREAM20 or FLOW10.");
    }
  };

  const completeOrderAndNavigate = (data: {
    orderId: string;
    email?: string;
    name?: string;
    paidAt?: string;
    unlockedAt?: string;
    subtotalInr?: number;
    discountInr?: number;
    totalInr?: number;
    couponCode?: string | null;
    paymentMode?: "free" | "preview" | "razorpay";
    paymentMethod?: PaymentMethod;
    token?: string;
    purchasedItems?: SavedOrderRecord["purchasedItems"];
    unlockedItems: SavedOrderRecord["items"];
  }) => {
    const record: SavedOrderRecord = {
      orderId: data.orderId,
      email: data.email || email.trim(),
      name: data.name || name.trim() || "Creator",
      unlockedAt: data.paidAt || data.unlockedAt || new Date().toISOString(),
      subtotalInr: data.subtotalInr ?? pricing.subtotalInr,
      discountInr: data.discountInr ?? pricing.discountInr,
      totalInr: data.totalInr ?? pricing.totalInr,
      couponCode: data.couponCode ?? (pricing.appliedCoupon?.code || null),
      paymentMode: data.paymentMode,
      paymentMethod: data.paymentMethod,
      token: data.token,
      purchasedItems: data.purchasedItems,
      items: data.unlockedItems || [],
    };
    saveUnlockedOrder(record);
    setCheckoutItems(null);
    if (isCheckingOutCart) {
      clearCart();
    }
    navigate(`/order/${encodeURIComponent(data.orderId)}`);
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError("Please enter a valid email address for PDF & prompt vault delivery.");
      return;
    }

    setLoading(true);
    const enterStaticPreview = () => {
      const staticOrder = buildStaticOrderRecord({
        items: activeItems,
        catalog,
        pricing,
        couponCode,
        name,
        email,
        paymentMethod,
      });
      if (staticOrder.freeUnlock) {
        completeOrderAndNavigate(staticOrder);
        return;
      }
      setPreviewOrder({
        orderId: staticOrder.orderId,
        totalInr: staticOrder.totalInr,
        paymentMethod,
        staticMode: true,
      });
    };

    try {
      const resp = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemIds: activeItems.map((i) => i.id),
          couponCode,
          name: name.trim(),
          email: email.trim(),
          paymentMethod,
        }),
      });
      if (resp.status === 404 || resp.status === 405 || !isJsonContentType(resp)) {
        enterStaticPreview();
        return;
      }
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || "Failed to initialize Razorpay order.");
      }

      if (data.freeUnlock) {
        completeOrderAndNavigate(data);
        return;
      }

      if (data.mode === "razorpay") {
        if (typeof window === "undefined" || !window.Razorpay) {
          throw new Error("Razorpay SDK is still loading. Please retry in a moment.");
        }
        const rzp = new window.Razorpay({
          key: data.razorpayKeyId,
          amount: data.amountPaise,
          currency: data.currency || "INR",
          name: "Dream CGI",
          description: `Dream CGI Studio (${activeItems.length} item${activeItems.length > 1 ? "s" : ""})`,
          order_id: data.razorpayOrderId,
          prefill: { name: name.trim(), email: email.trim() },
          theme: { color: "#F59E0B" },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            setLoading(true);
            try {
              const verifyResp = await fetch("/api/orders/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId: data.orderId, ...response }),
              });
              const verifyData = await verifyResp.json();
              if (!verifyResp.ok || !verifyData.ok) {
                throw new Error(verifyData.error || "Payment verification failed.");
              }
              completeOrderAndNavigate(verifyData);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Payment verification failed.");
            } finally {
              setLoading(false);
            }
          },
        });
        rzp.open();
        return;
      }

      // Preview simulation mode
      setPreviewOrder({
        orderId: data.orderId,
        totalInr: data.totalInr,
        paymentMethod,
      });
    } catch (err) {
      if (err instanceof TypeError) {
        enterStaticPreview();
      } else {
        setError(err instanceof Error ? err.message : "Checkout failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPreviewPayment = async () => {
    if (!previewOrder) return;
    setLoading(true);
    setError(null);
    const completeStaticUnlock = () => {
      const staticOrder = buildStaticOrderRecord({
        orderId: previewOrder.orderId,
        items: activeItems,
        catalog,
        pricing,
        couponCode,
        name,
        email,
        paymentMethod: previewOrder.paymentMethod,
      });
      completeOrderAndNavigate(staticOrder);
    };

    if (previewOrder.staticMode) {
      completeStaticUnlock();
      setLoading(false);
      return;
    }

    try {
      const resp = await fetch("/api/orders/preview-unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: previewOrder.orderId,
          paymentMethod: previewOrder.paymentMethod,
        }),
      });
      if (resp.status === 404 || resp.status === 405 || !isJsonContentType(resp)) {
        completeStaticUnlock();
        return;
      }
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || "Preview unlock failed.");
      }
      completeOrderAndNavigate(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Preview unlock failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div ref={containerRef} className="organimo-glow pt-24 pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div data-motion="hero" className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono text-[11px] text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>
                {razorpayConfigured
                  ? "RAZORPAY LIVE INR CHECKOUT"
                  : "RAZORPAY-READY SIMULATED CHECKOUT"}
              </span>
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Complete your{" "}
              <span className="font-normal text-amber-300" style={{ fontFamily: "var(--font-script)" }}>
                studio unlock
              </span>
            </h1>
          </div>

          <Link
            to="/cart"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10"
          >
            <span>Return to Bag</span>
          </Link>
        </div>

        {activeItems.length === 0 ? (
          <div className="studio-card mt-10 rounded-3xl p-10 text-center">
            <Lock className="mx-auto h-10 w-10 text-zinc-500" />
            <h2 className="mt-4 text-xl font-semibold text-white">No items selected for checkout</h2>
            <p className="mx-auto mt-2 max-w-md text-xs text-zinc-400">
              Add any course, PDF playbook, prompt pack, or Studio Bundle to begin checkout—or test the flow free with our Starter Kit.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/store"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-amber-200"
              >
                <span>Browse Store</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={grabFreeKit}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-6 py-2.5 text-xs font-semibold text-amber-300 hover:bg-amber-400/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Unlock Free Starter Kit</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Left Checkout Form or Preview Sandbox */}
            <div className="min-w-0 lg:col-span-7">
              {previewOrder ? (
                <div className="studio-card space-y-6 rounded-3xl p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-[11px] text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>RAZORPAY PREVIEW SANDBOX</span>
                    </span>
                    <span className="font-mono text-xs text-zinc-400">Order: {previewOrder.orderId}</span>
                  </div>

                  <div>
                    <h2 className="text-2xl font-semibold text-white">Simulate Razorpay INR Authorization</h2>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                      Razorpay live API keys are not set in this preview environment, so your order{" "}
                      <code className="font-mono text-amber-300">{previewOrder.orderId}</code> is staged for safe
                      simulated payment via{" "}
                      <strong className="text-white uppercase">{previewOrder.paymentMethod}</strong>.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-black/60 p-5">
                    <div className="flex items-center justify-between text-xs text-zinc-300">
                      <span>Authorized Amount</span>
                      <span className="text-xl font-bold text-white">
                        ₹{previewOrder.totalInr.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {PAYMENT_OPTIONS.map((opt) => {
                        const active = previewOrder.paymentMethod === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPreviewOrder({ ...previewOrder, paymentMethod: opt.id })}
                            className={`min-h-11 rounded-xl border px-3 py-2 font-mono text-[11px] uppercase transition ${
                              active
                                ? "border-amber-400/60 bg-amber-400/15 text-amber-200"
                                : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                            }`}
                          >
                            {opt.id}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {error && (
                    <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleConfirmPreviewPayment}
                      disabled={loading}
                      className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-xs font-semibold text-black transition hover:bg-amber-300 disabled:opacity-60"
                    >
                      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>Complete Simulated Payment &amp; Unlock</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewOrder(null)}
                      className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 px-5 py-3 text-xs font-medium text-zinc-300 hover:bg-white/10"
                    >
                      Edit Details
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCreateOrder} className="studio-card space-y-6 rounded-3xl p-6 sm:p-8">
                  <div>
                    <p className="font-mono text-xs text-amber-300 uppercase">Step 01 · Digital Licensing Details</p>
                    <h2 className="mt-1 text-xl font-semibold text-white">Creator / Studio Information</h2>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="chk-name" className="mb-1.5 block text-xs font-medium text-zinc-200">
                        Full Name
                      </label>
                      <input
                        id="chk-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Aarav Mehta"
                        className="min-h-11 w-full rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-email" className="mb-1.5 block text-xs font-medium text-zinc-200">
                        Delivery Email
                      </label>
                      <input
                        id="chk-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="director@studio.com"
                        className="min-h-11 w-full rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
                      />
                    </div>
                  </div>

                  {pricing.totalInr > 0 && (
                    <div>
                      <p className="font-mono text-xs text-amber-300 uppercase">Step 02 · Razorpay INR Payment Method</p>
                      <div className="mt-3 space-y-2.5">
                        {PAYMENT_OPTIONS.map((opt) => {
                          const Icon = opt.icon;
                          const active = paymentMethod === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setPaymentMethod(opt.id)}
                              className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                                active
                                  ? "border-amber-400/60 bg-amber-400/10"
                                  : "border-white/[0.08] bg-black/45 hover:border-white/25"
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                                  <Icon className={`h-4 w-4 ${active ? "text-amber-300" : "text-zinc-400"}`} />
                                </span>
                                <div>
                                  <p className="text-sm font-medium text-white">{opt.label}</p>
                                  <p className="text-xs text-zinc-400">{opt.detail}</p>
                                </div>
                              </div>
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                                  active ? "border-amber-400 bg-amber-400 text-black" : "border-white/20"
                                }`}
                              >
                                {active && <Check className="h-3 w-3" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {error && (
                    <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200 disabled:opacity-60"
                  >
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>
                      {pricing.totalInr === 0
                        ? "Unlock Free Digital Library Now"
                        : razorpayConfigured
                          ? `Pay ₹${pricing.totalInr.toLocaleString("en-IN")} via Razorpay`
                          : `Continue to Razorpay Preview (₹${pricing.totalInr.toLocaleString("en-IN")})`}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>

            {/* Right Summary Column */}
            <aside className="min-w-0 space-y-5 lg:col-span-5">
              {overlapIds.length > 0 && (
                <div className="rounded-3xl border border-amber-400/40 bg-amber-400/10 p-4">
                  <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-amber-200">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Bundle overlap in bag</span>
                  </p>
                  <button
                    type="button"
                    onClick={removeOverlappingItemsFromCart}
                    className="mt-2 rounded-full bg-amber-400 px-3.5 py-1.5 text-[11px] font-semibold text-black hover:bg-amber-300"
                  >
                    Remove Included Duplicates
                  </button>
                </div>
              )}

              <div className="studio-card space-y-5 rounded-3xl p-6">
                <h2 className="text-lg font-semibold text-white">
                  Order Items ({activeItems.length})
                </h2>

                <div className="space-y-3">
                  {activeItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 rounded-2xl border border-white/[0.07] bg-black/45 p-3.5"
                    >
                      <div className="min-w-0">
                        <span className="font-mono text-[10px] text-amber-300 uppercase">{item.type}</span>
                        <p className="text-xs font-semibold text-white">{item.title}</p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold text-zinc-200">
                        {item.priceInr === 0 ? "FREE" : `₹${item.priceInr.toLocaleString("en-IN")}`}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Coupon */}
                <div>
                  <div className="flex gap-2">
                    <div className="relative min-w-0 flex-1">
                      <Tag className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Promo code (DREAM20)"
                        aria-label="Checkout coupon code"
                        className="min-h-11 w-full rounded-xl border border-white/10 bg-black/60 py-2 pr-3 pl-9 font-mono text-xs text-white uppercase placeholder:normal-case placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon(promoInput)}
                      className="min-h-11 rounded-xl border border-white/15 bg-white/[0.06] px-4 text-xs font-semibold text-white hover:bg-white/15"
                    >
                      Apply
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {coupons.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => handleApplyCoupon(c.code)}
                        className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[10px] text-amber-300 hover:bg-amber-400/20"
                      >
                        {c.code} (-{c.discountPercent}%)
                      </button>
                    ))}
                  </div>
                </div>

                {/* Breakdown */}
                <div className="space-y-2 border-t border-white/[0.08] pt-4 text-xs">
                  <div className="flex justify-between text-zinc-300">
                    <span>Subtotal</span>
                    <span>₹{pricing.subtotalInr.toLocaleString("en-IN")}</span>
                  </div>
                  {pricing.discountInr > 0 && (
                    <div className="flex justify-between text-emerald-300">
                      <span>Coupon ({pricing.appliedCoupon?.code})</span>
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
