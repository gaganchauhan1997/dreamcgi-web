import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Check, Copy, Download, Loader2, ShieldCheck, Sparkles, Unlock, X } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import type { CatalogItem, UnlockedItem } from "../types";

interface CheckoutModalProps {
  open: boolean;
  items: CatalogItem[];
  couponCode: string;
  onClose: () => void;
  onClearCart: () => void;
}

export function CheckoutModal({ open, items, couponCode, onClose, onClearCart }: CheckoutModalProps) {
  const { saveUnlockedOrder } = useStudio();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewOrderId, setPreviewOrderId] = useState<string | null>(null);
  const [previewAmount, setPreviewAmount] = useState<number>(0);
  const [unlockedOrderId, setUnlockedOrderId] = useState<string | null>(null);
  const [unlockedItems, setUnlockedItems] = useState<UnlockedItem[] | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!open) return null;

  const resetAndClose = () => {
    setError(null);
    setPreviewOrderId(null);
    setUnlockedItems(null);
    setUnlockedOrderId(null);
    onClose();
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  const finishUnlock = (orderId: string, unlocked: UnlockedItem[]) => {
    setUnlockedOrderId(orderId);
    setUnlockedItems(unlocked);
    saveUnlockedOrder({
      orderId,
      email: email.trim(),
      unlockedAt: new Date().toISOString(),
      items: unlocked,
    });
    onClearCart();
  };

  const startOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const resp = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemIds: items.map((i) => i.id),
          couponCode,
          name,
          email,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || "Failed to initialize checkout.");
      }

      if (data.freeUnlock) {
        finishUnlock(data.orderId, data.unlockedItems);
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
              finishUnlock(data.orderId, verifyData.unlockedItems);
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

      setPreviewOrderId(data.orderId);
      setPreviewAmount(data.totalInr);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setLoading(false);
    }
  };

  const triggerPreviewUnlock = async () => {
    if (!previewOrderId) return;
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/api/orders/preview-unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: previewOrderId }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) throw new Error(data.error || "Unlock failed");
      finishUnlock(previewOrderId, data.unlockedItems);
      setPreviewOrderId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unlock failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="studio-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8">
        <button
          type="button"
          onClick={resetAndClose}
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-zinc-300 hover:bg-white/15"
          aria-label="Close checkout"
        >
          <X className="h-4 w-4" />
        </button>

        {unlockedItems ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-xs text-emerald-300">
                <Unlock className="h-3.5 w-3.5" />
                <span>SAVED TO MY STUDIO LIBRARY</span>
              </span>
              {unlockedOrderId && (
                <span className="font-mono text-[11px] text-zinc-400">Order: {unlockedOrderId}</span>
              )}
            </div>
            <h3 className="mt-3 text-2xl font-semibold text-white">Your PDFs &amp; Google Flow Prompts Are Ready</h3>
            <p className="mt-1 text-xs text-zinc-400">
              Download your PDFs right here or open <strong className="text-zinc-200">My Library</strong> anytime to access them again.
            </p>

            <div className="mt-6 space-y-5">
              {unlockedItems.map((unlocked) => (
                <div key={unlocked.id} className="rounded-2xl border border-white/10 bg-black/60 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                    <div>
                      <span className="font-mono text-[10px] text-amber-300 uppercase">{unlocked.type}</span>
                      <h4 className="text-base font-semibold text-white">{unlocked.title}</h4>
                    </div>
                    <a
                      href={unlocked.pdfUrl}
                      className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download PDF</span>
                    </a>
                  </div>

                  <div className="mt-4 space-y-3">
                    {unlocked.prompts.map((p, idx) => {
                      const copyId = `${unlocked.id}-${idx}`;
                      return (
                        <div key={p.title} className="rounded-xl border border-white/[0.07] bg-zinc-950 p-3.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-amber-200">{p.title}</p>
                            <button
                              type="button"
                              onClick={() => handleCopy(copyId, p.prompt)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-300 hover:text-amber-300"
                            >
                              {copiedKey === copyId ? (
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              <span>{copiedKey === copyId ? "Copied" : "Copy Prompt"}</span>
                            </button>
                          </div>
                          <p className="mt-1 font-mono text-[10px] text-zinc-500">{p.lens}</p>
                          <p className="mt-2 font-mono text-xs leading-relaxed text-zinc-200">{p.prompt}</p>
                          <p className="mt-2 text-[11px] text-zinc-400">
                            <strong className="text-zinc-300">Flow Note:</strong> {p.flowNotes}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  resetAndClose();
                  navigate("/library");
                }}
                className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-400/15 px-5 py-2.5 text-xs font-semibold text-sky-200 hover:bg-sky-400/25"
              >
                <span>Open My Studio Library</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : previewOrderId ? (
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-[11px] text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              RAZORPAY PREVIEW SANDBOX
            </span>
            <h3 className="mt-3 text-xl font-semibold text-white">Razorpay Live Keys Not Configured Yet</h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Order <code className="text-zinc-200">{previewOrderId}</code> (Total:{" "}
              <strong className="text-white">₹{previewAmount.toLocaleString("en-IN")}</strong>) is ready. Once you add{" "}
              <code className="text-amber-300">RAZORPAY_KEY_ID</code> &amp;{" "}
              <code className="text-amber-300">RAZORPAY_KEY_SECRET</code>, live UPI/card popups activate automatically—or simulate unlocking into your Studio Library now:
            </p>
            {error && <p className="mt-3 text-xs text-rose-400">{error}</p>}
            <button
              type="button"
              onClick={triggerPreviewUnlock}
              disabled={loading}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-xs font-semibold text-black hover:bg-amber-300 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Simulate Paid Unlock &amp; Save to Library</span>
            </button>
          </div>
        ) : (
          <form onSubmit={startOrder} className="space-y-4">
            <div className="flex items-center gap-2 font-mono text-xs text-amber-300">
              <ShieldCheck className="h-4 w-4" />
              <span>SECURED BY RAZORPAY CHECKOUT</span>
            </div>
            <h3 className="text-2xl font-semibold text-white">Complete Your Studio Order</h3>
            <p className="text-xs text-zinc-400">
              Enter your details for instant PDF licensing and Google Flow vault access ({items.length} item
              {items.length > 1 ? "s" : ""}).
            </p>

            <div>
              <label htmlFor="checkout-name" className="mb-1.5 block text-xs font-medium text-zinc-300">
                Full Name
              </label>
              <input
                id="checkout-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Gagan Chauhan"
                className="w-full rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-amber-400/50 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="checkout-email" className="mb-1.5 block text-xs font-medium text-zinc-300">
                Email Address (for PDF license &amp; order lookup)
              </label>
              <input
                id="checkout-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="creator@dreamcgi.com"
                className="w-full rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-amber-400/50 focus:outline-none"
              />
            </div>

            {error && <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Continue to Razorpay / Instant Unlock</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
