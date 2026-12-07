import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Check, Copy, Download, FolderLock, Loader2, Search, Sparkles } from "lucide-react";
import { useStudio } from "../context/StudioContext";

export function LibraryPage() {
  const { libraryRecords, saveUnlockedOrder, grabFreeKit } = useStudio();
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string) => {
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
    try {
      const resp = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, email }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) throw new Error(data.error || "Order not found");
      saveUnlockedOrder({
        orderId: data.orderId,
        email: data.email,
        unlockedAt: data.paidAt || new Date().toISOString(),
        items: data.unlockedItems,
      });
      setOrderId("");
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : "Lookup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 font-mono text-[11px] text-sky-300">
            <FolderLock className="h-3.5 w-3.5" />
            <span>MY STUDIO LIBRARY</span>
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Unlocked PDFs &amp;{" "}
            <span className="font-normal text-sky-300" style={{ fontFamily: "var(--font-script)" }}>
              Google Flow Vault
            </span>
          </h1>
          <p className="mt-3 text-sm text-zinc-400">
            Access your downloaded PDF playbooks, course workbooks, and unlocked Google Flow prompts anytime.
          </p>
        </motion.div>

        {/* Restore Order Form */}
        <form onSubmit={handleLookup} className="studio-card mt-8 rounded-2xl p-5">
          <p className="font-mono text-[11px] text-zinc-400 uppercase">Restore Purchases From Another Browser</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Order ID (e.g. dcgi_...)"
              aria-label="Order ID"
              className="rounded-xl border border-white/10 bg-black/60 px-3.5 py-2 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-sky-400/50 focus:outline-none"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email used at checkout"
              aria-label="Checkout email"
              className="rounded-xl border border-white/10 bg-black/60 px-3.5 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-sky-400/50 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-sky-200 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
              <span>Restore Order</span>
            </button>
          </div>
          {lookupError && <p className="mt-2 text-xs text-rose-400">{lookupError}</p>}
        </form>

        {/* Saved Unlocked Records */}
        <div className="mt-10 space-y-6">
          {libraryRecords.length === 0 ? (
            <div className="studio-card rounded-3xl p-10 text-center">
              <FolderLock className="mx-auto h-10 w-10 text-zinc-600" />
              <h2 className="mt-4 text-lg font-semibold text-white">No unlocked items in this browser yet</h2>
              <p className="mx-auto mt-2 max-w-md text-xs text-zinc-400">
                Try the Free Google Flow Starter PDF first or explore our Prompt Vault &amp; Playbooks.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={grabFreeKit}
                  className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-xs font-semibold text-black hover:bg-amber-300"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Unlock Free Starter PDF</span>
                </button>
                <Link
                  to="/prompts"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium text-white hover:bg-white/10"
                >
                  Browse Flow Vault
                </Link>
              </div>
            </div>
          ) : (
            libraryRecords.map((rec) => (
              <div key={rec.orderId} className="studio-card rounded-3xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4 font-mono text-xs">
                  <span className="text-emerald-400">ORDER {rec.orderId}</span>
                  <span className="text-zinc-500">{rec.email}</span>
                </div>

                <div className="mt-5 space-y-5">
                  {rec.items.map((item) => (
                    <div key={item.id} className="rounded-2xl border border-white/[0.08] bg-black/60 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="font-mono text-[10px] text-amber-300 uppercase">{item.type}</span>
                          <h3 className="text-base font-semibold text-white">{item.title}</h3>
                        </div>
                        <a
                          href={item.pdfUrl}
                          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-amber-200"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download PDF</span>
                        </a>
                      </div>

                      <div className="mt-4 space-y-3">
                        {item.prompts.map((p, idx) => {
                          const cKey = `${rec.orderId}-${item.id}-${idx}`;
                          return (
                            <div key={p.title} className="rounded-xl border border-white/[0.07] bg-zinc-950 p-3.5">
                              <div className="flex items-center justify-between gap-2">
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
                              <p className="mt-1 font-mono text-[10px] text-zinc-500">{p.lens}</p>
                              <p className="mt-2 font-mono text-xs text-zinc-200">{p.prompt}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
