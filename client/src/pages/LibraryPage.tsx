import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Download,
  FileJson,
  FileText,
  FolderLock,
  Layers,
  Loader2,
  Search,
  Sparkles,
  Terminal,
} from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { useStudioMotion } from "../hooks/useStudioMotion";
import type { ProductType, SavedOrderRecord } from "../types";

const TYPE_META: Record<ProductType, { label: string; icon: typeof Terminal }> = {
  course: { label: "AI Filmmaking Academy", icon: BookOpen },
  pdf: { label: "PDF Playbook", icon: FileText },
  "prompt-pack": { label: "Google Flow Prompt Pack", icon: Terminal },
  bundle: { label: "Studio Bundle", icon: Layers },
};

export function LibraryPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  const navigate = useNavigate();
  const { libraryRecords, saveUnlockedOrder, grabFreeKit } = useStudio();

  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupSuccess, setLookupSuccess] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = "My Studio Library & Order Lookup — Dream CGI";
    }
  }, []);

  const handleCopy = async (key: string, text: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLookupError(null);
    setLookupSuccess(null);

    try {
      const payload: { email: string; orderId?: string } = { email: email.trim() };
      if (orderId.trim()) {
        payload.orderId = orderId.trim();
      }

      const resp = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || "No paid orders matched that lookup.");
      }

      const ordersList = Array.isArray(data.orders) && data.orders.length > 0 ? data.orders : [data];
      for (const ord of ordersList) {
        const record: SavedOrderRecord = {
          orderId: ord.orderId,
          email: ord.email,
          name: ord.name,
          unlockedAt: ord.paidAt || ord.unlockedAt || new Date().toISOString(),
          subtotalInr: ord.subtotalInr,
          discountInr: ord.discountInr,
          totalInr: ord.totalInr,
          couponCode: ord.couponCode ?? null,
          paymentMode: ord.paymentMode,
          paymentMethod: ord.paymentMethod,
          token: ord.token,
          purchasedItems: ord.purchasedItems,
          items: ord.unlockedItems || [],
        };
        saveUnlockedOrder(record);
      }

      setOrderId("");
      setLookupSuccess(`Restored ${ordersList.length} verified order${ordersList.length > 1 ? "s" : ""}.`);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : "Lookup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div ref={containerRef} className="organimo-glow pt-24 pb-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div data-motion="hero">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 font-mono text-[11px] text-sky-300">
            <FolderLock className="h-3.5 w-3.5" />
            <span>MY STUDIO LIBRARY &amp; ACCOUNT</span>
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Unlocked PDFs &amp;{" "}
            <span className="font-normal text-sky-300" style={{ fontFamily: "var(--font-script)" }}>
              Google Flow Vault
            </span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-zinc-300">
            Access your downloaded DRM-free PDF playbooks, course workbooks, JSON Prompt Vault exports, and full
            copy-ready Google Flow blueprints anytime.
          </p>
        </div>

        {/* Account Order Lookup (Order ID + Email OR Email alone) */}
        <form onSubmit={handleLookup} className="studio-card mt-8 rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[11px] text-amber-300 uppercase">
              Restore Purchases · Email Alone or Order ID + Email
            </p>
            <span className="font-mono text-[10px] text-zinc-400">Signed 7-day Token Refresh</span>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-12">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email used at checkout (required)"
              aria-label="Checkout email"
              className="min-h-11 rounded-xl border border-white/10 bg-black/60 px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400/50 focus:outline-none sm:col-span-5"
            />
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Order ID (optional, e.g. dcgi_...)"
              aria-label="Order ID"
              className="min-h-11 rounded-xl border border-white/10 bg-black/60 px-3.5 py-2 font-mono text-xs text-white placeholder:text-zinc-500 focus:border-sky-400/50 focus:outline-none sm:col-span-4"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-sky-200 disabled:opacity-60 sm:col-span-3"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
              <span>Find Orders</span>
            </button>
          </div>
          {lookupError && <p className="mt-2.5 text-xs text-rose-400">{lookupError}</p>}
          {lookupSuccess && <p className="mt-2.5 text-xs text-emerald-300">{lookupSuccess}</p>}
        </form>

        {/* Saved Unlocked Records */}
        <div className="mt-10 space-y-6">
          {libraryRecords.length === 0 ? (
            <div className="studio-card rounded-3xl p-10 text-center">
              <FolderLock className="mx-auto h-10 w-10 text-zinc-500" />
              <h2 className="mt-4 text-lg font-semibold text-white">No unlocked items in this browser yet</h2>
              <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-zinc-400">
                Enter your checkout email above to restore past orders, try our ₹0 Google Flow Starter PDF, or browse the Storefront.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    grabFreeKit();
                    navigate("/checkout");
                  }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-xs font-semibold text-black hover:bg-amber-300"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Unlock Free Starter PDF</span>
                </button>
                <Link
                  to="/store"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium text-white hover:bg-white/10"
                >
                  <span>Browse Store</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            libraryRecords.map((rec) => (
              <div key={rec.orderId} className="studio-card rounded-3xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4 font-mono text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <Link to={`/order/${encodeURIComponent(rec.orderId)}`} className="text-emerald-400 hover:underline">
                      ORDER {rec.orderId}
                    </Link>
                    {rec.paymentMode && (
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] text-zinc-300 uppercase">
                        {rec.paymentMode}
                      </span>
                    )}
                  </div>
                  <span className="text-zinc-400">{rec.email}</span>
                </div>

                <div className="mt-5 space-y-5">
                  {rec.items.map((item) => {
                    const meta = TYPE_META[item.type] || TYPE_META["prompt-pack"];
                    const Icon = meta.icon;
                    return (
                      <div key={item.id} className="rounded-2xl border border-white/[0.08] bg-black/60 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0">
                            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-amber-300 uppercase">
                              <Icon className="h-3 w-3" />
                              <span>{meta.label}</span>
                            </span>
                            <h3 className="mt-1 text-base font-semibold text-white">{item.title}</h3>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <a
                              href={item.pdfUrl}
                              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-amber-200"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>Download PDF</span>
                            </a>
                            {item.jsonUrl && (
                              <a
                                href={item.jsonUrl}
                                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-sky-400/35 bg-sky-400/10 px-4 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-400/20"
                              >
                                <FileJson className="h-3.5 w-3.5" />
                                <span>JSON Vault</span>
                              </a>
                            )}
                          </div>
                        </div>

                        <div className="mt-4 space-y-3">
                          {item.prompts.map((p, idx) => {
                            const cKey = `${rec.orderId}-${item.id}-${idx}`;
                            return (
                              <div key={p.title} className="rounded-xl border border-white/[0.07] bg-zinc-950 p-3.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <p className="text-xs font-semibold text-amber-200">{p.title}</p>
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(cKey, p.prompt)}
                                    className="inline-flex items-center gap-1 text-[11px] text-zinc-300 hover:text-amber-300"
                                  >
                                    {copiedKey === cKey ? (
                                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                                    ) : (
                                      <Copy className="h-3.5 w-3.5" />
                                    )}
                                    <span>{copiedKey === cKey ? "Copied" : "Copy"}</span>
                                  </button>
                                </div>
                                <p className="mt-1 font-mono text-[10px] text-zinc-400">{p.lens}</p>
                                <p className="mt-2 font-mono text-xs leading-relaxed break-words text-zinc-200">
                                  {p.prompt}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
