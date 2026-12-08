import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Loader2, Mail, Send } from "lucide-react";
import { useStudioMotion } from "../hooks/useStudioMotion";
import { TrustStrip } from "../components/TrustStrip";

export function ContactPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState("Commercial AI Film");
  const [budget, setBudget] = useState("₹50,000 – ₹2,00,000");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketId, setTicketId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = "Agency & Studio Inquiries — Dream CGI";
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, projectType, budget, message }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) throw new Error(data.error || "Could not submit inquiry");
      setTicketId(data.ticketId);
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed submitting inquiry");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div ref={containerRef} className="organimo-glow pt-24 pb-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div data-motion="hero">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-[11px] text-amber-300">
            <Mail className="h-3.5 w-3.5" />
            <span>STUDIO &amp; AGENCY INQUIRIES</span>
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Commission a film or{" "}
            <span className="font-normal text-amber-300" style={{ fontFamily: "var(--font-script)" }}>
              book 1-on-1 training
            </span>
          </h1>
          <p className="mt-3 text-sm text-zinc-300">
            Need custom Google Flow commercial production, agency team workshops, or help with your Dream CGI order? Send
            us a brief below or check our <Link to="/faq" className="text-amber-300 underline">FAQ</Link>.
          </p>
        </div>

        <div className="studio-card mt-10 rounded-3xl p-6 sm:p-8">
          {ticketId ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
              <h2 className="mt-4 text-xl font-semibold text-white">Inquiry Received</h2>
              <p className="mt-2 text-xs text-zinc-300">
                Reference Ticket: <code className="font-mono text-amber-300">{ticketId}</code>. Our studio team will
                reply to <strong className="text-white">{email}</strong> within 24 hours.
              </p>
              <button
                type="button"
                onClick={() => setTicketId(null)}
                className="mt-6 min-h-11 rounded-full border border-white/15 px-5 py-2 text-xs font-medium text-white hover:bg-white/10"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-name" className="mb-1.5 block text-xs font-medium text-zinc-200">
                    Your Name
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Gagan Chauhan"
                    className="min-h-11 w-full rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="inq-email" className="mb-1.5 block text-xs font-medium text-zinc-200">
                    Work Email
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="studio@company.com"
                    className="min-h-11 w-full rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-type" className="mb-1.5 block text-xs font-medium text-zinc-200">
                    Inquiry Type
                  </label>
                  <select
                    id="inq-type"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="min-h-11 w-full rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                  >
                    <option>Commercial AI Film</option>
                    <option>Agency Team Google Flow Workshop</option>
                    <option>1-on-1 Director Mentorship</option>
                    <option>Order / PDF Support</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="inq-budget" className="mb-1.5 block text-xs font-medium text-zinc-200">
                    Estimated Budget
                  </label>
                  <select
                    id="inq-budget"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="min-h-11 w-full rounded-xl border border-white/10 bg-black/60 px-4 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                  >
                    <option>₹25,000 – ₹50,000</option>
                    <option>₹50,000 – ₹2,00,000</option>
                    <option>₹2,00,000+ (Brand Campaign)</option>
                    <option>Support / General Question</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="inq-msg" className="mb-1.5 block text-xs font-medium text-zinc-200">
                  Project Brief or Question
                </label>
                <textarea
                  id="inq-msg"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your film idea, product launch, or training needs..."
                  className="w-full rounded-xl border border-white/10 bg-black/60 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-semibold text-black transition hover:bg-amber-200 disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                <span>Submit Studio Inquiry</span>
              </button>
            </form>
          )}
        </div>

        <div className="mt-10">
          <TrustStrip compact />
        </div>
      </div>
    </div>
  );
}
