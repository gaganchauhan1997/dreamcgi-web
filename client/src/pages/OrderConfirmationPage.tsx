import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileJson,
  FileText,
  FolderLock,
  Layers,
  Loader2,
  Lock,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { useStudioMotion } from "../hooks/useStudioMotion";
import type { ProductType, SavedOrderRecord } from "../types";

const TYPE_LABEL: Record<ProductType, string> = {
  course: "AI Filmmaking Academy",
  pdf: "PDF Playbook",
  "prompt-pack": "Google Flow Prompt Pack",
  bundle: "Studio Bundle",
};

const TYPE_ICON: Record<ProductType, typeof Terminal> = {
  course: BookOpen,
  pdf: FileText,
  "prompt-pack": Terminal,
  bundle: Layers,
};

export function OrderConfirmationPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  const { orderId = "" } = useParams<{ orderId: string }>();
  const [searchParams] = useSearchParams();
  const { getOrderById, saveUnlockedOrder } = useStudio();

  const existingRecord = getOrderById(orderId);
  const [remoteRecord, setRemoteRecord] = useState<SavedOrderRecord | null>(null);
  const [verifyEmail, setVerifyEmail] = useState(() => searchParams.get("email") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const record = existingRecord || remoteRecord;

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = orderId ? `Order ${orderId} — Dream CGI` : "Order Confirmation — Dream CGI";
    }
  }, [orderId]);

  const fetchOrderFromApi = async (emailParam?: string, tokenParam?: string) => {
    if (!orderId) return;
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (emailParam) qs.set("email", emailParam.trim());
      if (tokenParam) qs.set("token", tokenParam.trim());
      const resp = await fetch(`/api/orders/${encodeURIComponent(orderId)}?${qs.toString()}`);
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || "Could not verify this order.");
      }
      const hydrated: SavedOrderRecord = {
        orderId: data.orderId,
        email: data.email,
        name: data.name,
        unlockedAt: data.paidAt || data.unlockedAt || new Date().toISOString(),
        subtotalInr: data.subtotalInr,
        discountInr: data.discountInr,
        totalInr: data.totalInr,
        couponCode: data.couponCode ?? null,
        paymentMode: data.paymentMode,
        paymentMethod: data.paymentMethod,
        token: data.token,
        purchasedItems: data.purchasedItems,
        items: data.unlockedItems || [],
      };
      setRemoteRecord(hydrated);
      saveUnlockedOrder(hydrated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order verification failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (existingRecord || !orderId) return;
    const urlEmail = searchParams.get("email");
    const urlToken = searchParams.get("token");
    if (urlEmail || urlToken) {
      void fetchOrderFromApi(urlEmail || undefined, urlToken || undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, existingRecord]);

  const handleCopyPrompt = async (key: string, text: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void fetchOrderFromApi(verifyEmail);
  };

  return (
    <div ref={containerRef} className="organimo-glow pt-24 pb-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {!record ? (
          <div data-motion="hero" className="studio-card rounded-3xl p-6 sm:p-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 font-mono text-[11px] text-sky-300">
              <Lock className="h-3.5 w-3.5" />
              <span>ORDER ACCESS VERIFICATION</span>
            </span>
            <h1 className="mt-4 text-2xl font-semibold text-white sm:text-4xl">
              Verify email for order{" "}
              <code className="font-mono text-amber-300">{orderId || "dcgi_..."}</code>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-300">
              For your privacy, entering the email address used at checkout restores your verified receipt, DRM-free PDF
              download links, and JSON Prompt Vault exports in this browser.
            </p>

            <form onSubmit={handleVerifySubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                value={verifyEmail}
                onChange={(e) => setVerifyEmail(e.target.value)}
                placeholder="Enter checkout email address..."
                aria-label="Checkout email address"
                className="min-h-11 flex-1 rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-sky-400/50 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-6 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Verify &amp; Unlock Order</span>
              </button>
            </form>

            {error && (
              <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                {error}
              </p>
            )}

            <div className="mt-8 flex flex-wrap gap-3 border-t border-white/[0.08] pt-6">
              <Link
                to="/library"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10"
              >
                <FolderLock className="h-3.5 w-3.5 text-sky-300" />
                <span>Lookup All Orders in Library</span>
              </Link>
              <Link
                to="/store"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10"
              >
                <span>Back to Store</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Confirmed Header */}
            <div data-motion="hero" className="studio-card rounded-3xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/15 px-3.5 py-1 font-mono text-[11px] font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>VERIFIED ORDER · DIGITAL VAULT UNLOCKED</span>
                </span>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-zinc-200">
                    MODE: {(record.paymentMode || "preview").toUpperCase()}
                  </span>
                  {record.paymentMethod && (
                    <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-amber-300">
                      METHOD: {record.paymentMethod.toUpperCase()}
                    </span>
                  )}
                </div>
              </div>

              <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white sm:text-4xl">
                Thank you{record.name ? `, ${record.name}` : ""} — your Dream CGI files are ready
              </h1>
              <p className="mt-2 text-sm text-zinc-300">
                Order <code className="font-mono text-amber-300">{record.orderId}</code> is licensed to{" "}
                <strong className="text-white">{record.email}</strong> and saved to your Digital Library.
              </p>

              {/* Purchased Receipt Lines */}
              {record.purchasedItems && record.purchasedItems.length > 0 && (
                <div className="mt-6 rounded-2xl border border-white/[0.08] bg-black/55 p-5">
                  <p className="font-mono text-[11px] text-zinc-400 uppercase">Itemized Receipt</p>
                  <div className="mt-3 space-y-2">
                    {record.purchasedItems.map((line) => (
                      <div key={line.id} className="flex items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <span className="font-medium text-white">{line.title}</span>
                          <span className="ml-2 font-mono text-[10px] text-zinc-400 uppercase">({line.type})</span>
                        </div>
                        <span className="shrink-0 font-mono text-zinc-200">
                          {line.priceInr === 0 ? "FREE" : `₹${line.priceInr.toLocaleString("en-IN")}`}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 space-y-1.5 border-t border-white/[0.08] pt-3 text-xs">
                    {typeof record.subtotalInr === "number" && (
                      <div className="flex justify-between text-zinc-400">
                        <span>Subtotal</span>
                        <span>₹{record.subtotalInr.toLocaleString("en-IN")}</span>
                      </div>
                    )}
                    {typeof record.discountInr === "number" && record.discountInr > 0 && (
                      <div className="flex justify-between text-emerald-300">
                        <span>Discount {record.couponCode ? `(${record.couponCode})` : ""}</span>
                        <span>-₹{record.discountInr.toLocaleString("en-IN")}</span>
                      </div>
                    )}
                    {typeof record.totalInr === "number" && (
                      <div className="flex justify-between font-semibold text-white">
                        <span>Paid Total (INR)</span>
                        <span>{record.totalInr === 0 ? "FREE" : `₹${record.totalInr.toLocaleString("en-IN")}`}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/library"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-amber-200"
                >
                  <FolderLock className="h-4 w-4" />
                  <span>Open My Studio Library</span>
                </Link>
                <Link
                  to="/store"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-zinc-200 hover:bg-white/10"
                >
                  <span>Browse More Releases</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Instant Delivery Hub */}
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-semibold text-white">
                  Instant Downloads &amp; Prompt Vault ({record.items.length})
                </h2>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Signed 7-day Token · DRM-Free PDFs</span>
                </span>
              </div>

              {record.items.map((unlocked) => {
                const Icon = TYPE_ICON[unlocked.type] || Terminal;
                return (
                  <div key={unlocked.id} className="studio-card rounded-3xl p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-amber-300 uppercase">
                          <Icon className="h-3.5 w-3.5" />
                          <span>{TYPE_LABEL[unlocked.type] || unlocked.type}</span>
                        </span>
                        <h3 className="mt-1 text-lg font-semibold text-white">{unlocked.title}</h3>
                      </div>

                      <div className="flex flex-wrap gap-2.5">
                        <a
                          href={unlocked.pdfUrl}
                          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download PDF</span>
                        </a>
                        {unlocked.jsonUrl && (
                          <a
                            href={unlocked.jsonUrl}
                            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sky-400/35 bg-sky-400/10 px-4 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-400/20"
                          >
                            <FileJson className="h-3.5 w-3.5" />
                            <span>JSON Prompt Vault</span>
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 space-y-3">
                      {unlocked.prompts.map((p, idx) => {
                        const cKey = `${unlocked.id}-${idx}`;
                        return (
                          <div key={p.title} className="rounded-2xl border border-white/[0.08] bg-black/55 p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-amber-200">{p.title}</p>
                              <button
                                type="button"
                                onClick={() => handleCopyPrompt(cKey, p.prompt)}
                                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-zinc-200 hover:border-amber-400/40 hover:text-amber-300"
                              >
                                {copiedKey === cKey ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                                <span>{copiedKey === cKey ? "Copied" : "Copy Prompt"}</span>
                              </button>
                            </div>
                            <p className="mt-1 font-mono text-[10px] text-zinc-400">{p.lens}</p>
                            <p className="mt-2 font-mono text-xs leading-relaxed break-words text-zinc-200">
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
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
