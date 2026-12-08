import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  Check,
  Copy,
  CreditCard,
  Download,
  FileJson,
  Loader2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Unlock,
  X,
} from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { buildStaticOrderRecord, isJsonContentType } from "../lib/staticCheckout";
import type {
  CatalogItem,
  PaymentMethod,
  PaymentMode,
  PurchasedLineItem,
  UnlockedItem,
} from "../types";

export interface CheckoutModalProps {
  open: boolean;
  items: CatalogItem[];
  couponCode: string;
  onClose: () => void;
  onClearCart?: () => void;
  isCartCheckout?: boolean;
}

const PREVIEW_METHODS: {
  id: "upi" | "card" | "netbanking";
  label: string;
  hint: string;
  icon: typeof Smartphone;
}[] = [
  { id: "upi", label: "UPI Instant", hint: "GPay · PhonePe · BHIM", icon: Smartphone },
  { id: "card", label: "Card", hint: "Visa · Mastercard · RuPay", icon: CreditCard },
  { id: "netbanking", label: "NetBanking", hint: "HDFC · ICICI · SBI", icon: Building2 },
];

export function CheckoutModal({
  open,
  items,
  couponCode,
  onClose,
  onClearCart,
  isCartCheckout = false,
}: CheckoutModalProps) {
  const { catalog, saveUnlockedOrder, computePricing } = useStudio();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewOrderId, setPreviewOrderId] = useState<string | null>(null);
  const [previewAmount, setPreviewAmount] = useState<number>(0);
  const [staticPreviewMode, setStaticPreviewMode] = useState(false);
  const [unlockedOrderId, setUnlockedOrderId] = useState<string | null>(null);
  const [unlockedItems, setUnlockedItems] = useState<UnlockedItem[] | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!open) return null;

  const { subtotalInr, discountInr, totalInr, appliedCoupon } = computePricing(items, couponCode);

  const resetAndClose = () => {
    setError(null);
    setPreviewOrderId(null);
    setUnlockedItems(null);
    setUnlockedOrderId(null);
    onClose();
  };

  const handleCopy = async (key: string, text: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const finishUnlock = (payload: {
    orderId: string;
    unlocked: UnlockedItem[];
    paymentMode?: PaymentMode;
    paymentMethod?: PaymentMethod;
    token?: string;
    purchasedItems?: PurchasedLineItem[];
    serverSubtotal?: number;
    serverDiscount?: number;
    serverTotal?: number;
    paidAt?: string;
  }) => {
    setUnlockedOrderId(payload.orderId);
    setUnlockedItems(payload.unlocked);
    saveUnlockedOrder({
      orderId: payload.orderId,
      email: email.trim(),
      name: name.trim() || undefined,
      unlockedAt: payload.paidAt || new Date().toISOString(),
      subtotalInr: payload.serverSubtotal ?? subtotalInr,
      discountInr: payload.serverDiscount ?? discountInr,
      totalInr: payload.serverTotal ?? totalInr,
      couponCode: appliedCoupon?.code || (couponCode ? couponCode.trim().toUpperCase() : null),
      paymentMode: payload.paymentMode,
      paymentMethod: payload.paymentMethod,
      token: payload.token,
      purchasedItems: payload.purchasedItems,
      items: payload.unlocked,
    });
    if (isCartCheckout) {
      onClearCart?.();
    }
  };

  const startOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const pricing = computePricing(items, couponCode);
    const enterStaticPreview = () => {
      const staticOrder = buildStaticOrderRecord({
        items,
        catalog,
        pricing,
        couponCode,
        name,
        email,
        paymentMethod,
      });
      if (staticOrder.freeUnlock) {
        finishUnlock({
          orderId: staticOrder.orderId,
          unlocked: staticOrder.unlockedItems,
          paymentMode: "free",
          paymentMethod: "free",
          purchasedItems: staticOrder.purchasedItems,
          serverSubtotal: staticOrder.subtotalInr,
          serverDiscount: staticOrder.discountInr,
          serverTotal: staticOrder.totalInr,
          paidAt: staticOrder.paidAt,
        });
        return;
      }
      setStaticPreviewMode(true);
      setPreviewOrderId(staticOrder.orderId);
      setPreviewAmount(staticOrder.totalInr);
    };

    try {
      const resp = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemIds: items.map((i) => i.id),
          couponCode,
          name,
          email,
          paymentMethod,
        }),
      });
      if (resp.status === 404 || resp.status === 405 || !isJsonContentType(resp)) {
        enterStaticPreview();
        return;
      }
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || "Failed to initialize checkout.");
      }

      if (data.freeUnlock) {
        finishUnlock({
          orderId: data.orderId,
          unlocked: data.unlockedItems,
          paymentMode: data.paymentMode || "free",
          paymentMethod: data.paymentMethod || "free",
          token: data.token,
          purchasedItems: data.purchasedItems,
          serverSubtotal: data.subtotalInr,
          serverDiscount: data.discountInr,
          serverTotal: data.totalInr,
        });
        return;
      }

      if (data.mode === "razorpay") {
        if (!window.Razorpay) {
          throw new Error("Razorpay checkout script is still loading. Please retry in a second.");
        }
        const rzp = new window.Razorpay({
          key: data.razorpayKeyId,
          amount: data.amountPaise,
          currency: data.currency || "INR",
          name: "Dream CGI",
          description: `Dream CGI Digital Studio (${items.length} item${items.length > 1 ? "s" : ""})`,
          order_id: data.razorpayOrderId,
          prefill: { name, email },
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
              finishUnlock({
                orderId: data.orderId,
                unlocked: verifyData.unlockedItems,
                paymentMode: verifyData.paymentMode || "razorpay",
                paymentMethod: verifyData.paymentMethod || "razorpay",
                token: verifyData.token,
                purchasedItems: verifyData.purchasedItems,
                serverSubtotal: verifyData.subtotalInr,
                serverDiscount: verifyData.discountInr,
                serverTotal: verifyData.totalInr,
                paidAt: verifyData.paidAt,
              });
            } catch (err) {
              setError(err instanceof Error ? err.message : "Verification error");
            } finally {
              setLoading(false);
            }
          },
        });
        rzp.open();
        return;
      }

      setStaticPreviewMode(false);
      setPreviewOrderId(data.orderId);
      setPreviewAmount(data.totalInr);
    } catch (err) {
      if (err instanceof TypeError) {
        enterStaticPreview();
      } else {
        setError(err instanceof Error ? err.message : "Checkout failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const triggerPreviewUnlock = async () => {
    if (!previewOrderId) return;
    setLoading(true);
    setError(null);
    const completeStaticUnlock = () => {
      const pricing = computePricing(items, couponCode);
      const staticOrder = buildStaticOrderRecord({
        orderId: previewOrderId,
        items,
        catalog,
        pricing,
        couponCode,
        name,
        email,
        paymentMethod,
      });
      finishUnlock({
        orderId: staticOrder.orderId,
        unlocked: staticOrder.unlockedItems,
        paymentMode: staticOrder.paymentMode,
        paymentMethod: staticOrder.paymentMethod,
        purchasedItems: staticOrder.purchasedItems,
        serverSubtotal: staticOrder.subtotalInr,
        serverDiscount: staticOrder.discountInr,
        serverTotal: staticOrder.totalInr,
        paidAt: staticOrder.paidAt,
      });
      setPreviewOrderId(null);
      setStaticPreviewMode(false);
    };

    if (staticPreviewMode) {
      completeStaticUnlock();
      setLoading(false);
      return;
    }

    try {
      const resp = await fetch("/api/orders/preview-unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: previewOrderId, paymentMethod }),
      });
      if (resp.status === 404 || resp.status === 405 || !isJsonContentType(resp)) {
        completeStaticUnlock();
        return;
      }
      const data = await resp.json();
      if (!resp.ok || !data.ok) throw new Error(data.error || "Unlock failed");
      finishUnlock({
        orderId: previewOrderId,
        unlocked: data.unlockedItems,
        paymentMode: data.paymentMode || "preview",
        paymentMethod: data.paymentMethod || paymentMethod,
        token: data.token,
        purchasedItems: data.purchasedItems,
        serverSubtotal: data.subtotalInr,
        serverDiscount: data.discountInr,
        serverTotal: data.totalInr,
        paidAt: data.paidAt,
      });
      setPreviewOrderId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unlock failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Dream CGI Razorpay Checkout"
    >
      <div className="studio-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8">
        <button
          type="button"
          onClick={resetAndClose}
          className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-zinc-300 transition hover:bg-white/15"
          aria-label="Close checkout"
        >
          <X className="h-4 w-4" />
        </button>

        {unlockedItems ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pr-10">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-xs text-emerald-300">
                <Unlock className="h-3.5 w-3.5" />
                <span>SAVED TO MY STUDIO LIBRARY</span>
              </span>
              {unlockedOrderId && (
                <span className="font-mono text-[11px] text-zinc-400">
                  Order: {unlockedOrderId}
                </span>
              )}
            </div>
            <h3 className="mt-3 text-2xl font-semibold text-white">
              Your PDFs &amp; Google Flow Prompts Are Ready
            </h3>
            <p className="mt-1 text-xs text-zinc-300">
              Download your DRM-free PDFs or JSON prompt vaults right here, or open your full order
              receipt anytime.
            </p>

            <div className="mt-6 space-y-5">
              {unlockedItems.map((unlocked) => (
                <div
                  key={unlocked.id}
                  className="rounded-2xl border border-white/10 bg-black/60 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                    <div>
                      <span className="font-mono text-[10px] text-amber-300 uppercase">
                        {unlocked.type}
                      </span>
                      <h4 className="text-base font-semibold text-white">{unlocked.title}</h4>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={unlocked.pdfUrl}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download PDF</span>
                      </a>
                      {unlocked.jsonUrl && (
                        <a
                          href={unlocked.jsonUrl}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/15"
                        >
                          <FileJson className="h-3.5 w-3.5 text-sky-300" />
                          <span>JSON Vault</span>
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    {unlocked.prompts.map((p, idx) => {
                      const copyId = `${unlocked.id}-${idx}`;
                      return (
                        <div
                          key={p.title}
                          className="rounded-xl border border-white/[0.07] bg-zinc-950 p-3.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-amber-200">{p.title}</p>
                            <button
                              type="button"
                              onClick={() => handleCopy(copyId, p.prompt)}
                              className="inline-flex min-h-[32px] items-center gap-1 text-[11px] font-medium text-zinc-300 hover:text-amber-300"
                            >
                              {copiedKey === copyId ? (
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              <span>{copiedKey === copyId ? "Copied" : "Copy Prompt"}</span>
                            </button>
                          </div>
                          <p className="mt-1 font-mono text-[10px] text-zinc-400">{p.lens}</p>
                          <p className="mt-2 font-mono text-xs leading-relaxed text-zinc-200">
                            {p.prompt}
                          </p>
                          <p className="mt-2 text-[11px] text-zinc-400">
                            <strong className="text-zinc-200">Flow Note:</strong> {p.flowNotes}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  resetAndClose();
                  navigate("/library");
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-5 py-2.5 text-xs font-semibold text-zinc-100 hover:bg-white/15"
              >
                <span>Open My Library</span>
              </button>
              {unlockedOrderId && (
                <button
                  type="button"
                  onClick={() => {
                    const targetId = unlockedOrderId;
                    resetAndClose();
                    navigate(`/order/${encodeURIComponent(targetId)}`);
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-xs font-semibold text-black hover:bg-amber-300"
                >
                  <span>View Order Receipt</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : previewOrderId ? (
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-[11px] text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              RAZORPAY PREVIEW SANDBOX
            </span>
            <h3 className="mt-3 text-xl font-semibold text-white">
              Select Simulated Razorpay Method
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-300">
              Order <code className="text-amber-200">{previewOrderId}</code> (Total:{" "}
              <strong className="text-white">₹{previewAmount.toLocaleString("en-IN")}</strong>) is
              staged. Live UPI/Card/NetBanking popups activate automatically when{" "}
              <code className="text-amber-300">RAZORPAY_KEY_ID</code> is configured—or simulate
              payment completion now:
            </p>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
              {PREVIEW_METHODS.map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`flex min-h-[56px] flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                      active
                        ? "border-amber-400/60 bg-amber-400/12 text-white"
                        : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <Icon className="h-4 w-4 text-amber-300" />
                      <span>{m.label}</span>
                    </div>
                    <span className="mt-1 font-mono text-[10px] text-zinc-400">{m.hint}</span>
                  </button>
                );
              })}
            </div>

            {error && <p className="mt-3 text-xs text-rose-400">{error}</p>}

            <button
              type="button"
              onClick={triggerPreviewUnlock}
              disabled={loading}
              className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-xs font-semibold text-black transition hover:bg-amber-300 disabled:opacity-60 sm:w-auto"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>
                Complete Simulated {paymentMethod.toUpperCase()} Payment &amp; Unlock Library
              </span>
            </button>
          </div>
        ) : (
          <form onSubmit={startOrder} className="space-y-4">
            <div className="flex items-center gap-2 font-mono text-xs text-amber-300">
              <ShieldCheck className="h-4 w-4" />
              <span>SECURED BY RAZORPAY INR CHECKOUT</span>
            </div>
            <h3 className="text-2xl font-semibold text-white">Complete Your Studio Order</h3>
            <p className="text-xs text-zinc-300">
              Enter your details for instant PDF licensing and Google Flow vault access (
              {items.length} item{items.length > 1 ? "s" : ""} ·{" "}
              <strong className="text-white">
                {totalInr === 0 ? "FREE" : `₹${totalInr.toLocaleString("en-IN")}`}
              </strong>
              {discountInr > 0 && (
                <span className="text-emerald-400">
                  {" "}
                  after -₹{discountInr.toLocaleString("en-IN")} promo
                </span>
              )}
              ).
            </p>

            <div>
              <label htmlFor="checkout-name" className="mb-1.5 block text-xs font-medium text-zinc-200">
                Full Name
              </label>
              <input
                id="checkout-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Gagan Chauhan"
                className="min-h-[44px] w-full rounded-xl border border-white/12 bg-black/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="checkout-email" className="mb-1.5 block text-xs font-medium text-zinc-200">
                Email Address (for PDF license &amp; order lookup)
              </label>
              <input
                id="checkout-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="creator@dreamcgi.com"
                className="min-h-[44px] w-full rounded-xl border border-white/12 bg-black/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
              />
            </div>

            {totalInr > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-medium text-zinc-200">
                  Preferred Payment Method
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {PREVIEW_METHODS.map((m) => {
                    const Icon = m.icon;
                    const active = paymentMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                          active
                            ? "border-amber-400/60 bg-amber-400/15 text-amber-200"
                            : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{m.label}</span>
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
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {totalInr === 0
                  ? "Unlock Free Starter PDF Instantly"
                  : "Continue to Razorpay / Instant Unlock"}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default CheckoutModal;
