import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, Copy, Lock, ShoppingBag, Sparkles, Terminal, Unlock } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { useStudioMotion } from "../hooks/useStudioMotion";
import { TrustStrip } from "../components/TrustStrip";

const SHOT_TEMPLATES = {
  cut1: [
    "24mm wide establishing shot, rain-slicked Tokyo basalt street at 02:14 AM, neon cyan puddle bounce",
    "24mm aerial helicopter crane ascent over crimson sand dunes toward a matte-black monolith at dusk",
    "32mm wide establishing shot, brutalist concrete cliffside studio above stormy waves at blue hour",
  ],
  cut2: [
    "40mm Panavision anamorphic tracking shot following lone courier in matte charcoal trench coat, warm sodium rim light",
    "50mm Cooke S4 eye-level medium shot, character turns slowly toward doorway, consistent fabric weave & face geometry",
    "35mm steadicam orbit keeping horizon steady, mist drifting through amber volumetric backlight",
  ],
  cut3: [
    "100mm macro probe linear push-in toward brushed titanium watch face, pinpoint overhead rim speculars",
    "85mm intimate close-up, subtle breath vapor in cool night air, Kodak 2383 halation and 35mm grain",
    "120fps tabletop motion-control reveal across travertine stone, crisp shadow roll-off",
  ],
};

export function PromptsPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  const navigate = useNavigate();
  const { catalog, cart, addToCart, setCheckoutItems, isItemUnlocked } = useStudio();
  const [cut1, setCut1] = useState(0);
  const [cut2, setCut2] = useState(0);
  const [cut3, setCut3] = useState(0);
  const [copiedChain, setCopiedChain] = useState(false);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = "Google Flow Prompt Vault — Dream CGI";
    }
  }, []);

  const promptPacks = catalog.filter((item) => item.type === "prompt-pack" || item.priceInr === 0);

  const chainedOutput = [
    `[CUT 01 - ESTABLISHING]\n${SHOT_TEMPLATES.cut1[cut1]}`,
    `[CUT 02 - JUMP-TO CONTINUITY]\n${SHOT_TEMPLATES.cut2[cut2]}`,
    `[CUT 03 - HERO / MACRO FINISH]\n${SHOT_TEMPLATES.cut3[cut3]}`,
  ].join("\n\n");

  const copyChain = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(chainedOutput);
      setCopiedChain(true);
      setTimeout(() => setCopiedChain(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div ref={containerRef} className="organimo-glow pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-motion="hero" className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-400/10 px-3 py-1 font-mono text-[11px] text-violet-300">
              <Terminal className="h-3.5 w-3.5" />
              <span>GOOGLE FLOW PROMPT VAULT</span>
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Engineered prompts for{" "}
              <span className="font-normal text-amber-300" style={{ fontFamily: "var(--font-script)" }}>
                Google Flow &amp; Veo 3
              </span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-zinc-300">
              Build multi-shot Scenebuilder sequences using the live composer below, or unlock 180+ commercial &amp;
              narrative prompt packs with JSON &amp; PDF exports.
            </p>
          </div>
          <Link
            to="/store?type=prompt-pack"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10"
          >
            <span>Browse All Packs</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Interactive Scenebuilder 3-Shot Composer */}
        <div data-motion="reveal" className="studio-card mt-10 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
            <div>
              <p className="font-mono text-xs text-amber-300 uppercase">Interactive Tool · Scenebuilder Chain Composer</p>
              <h2 className="mt-1 text-xl font-semibold text-white">Assemble a 3-Cut Google Flow Sequence</h2>
            </div>
            <button
              type="button"
              onClick={copyChain}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-amber-200"
            >
              {copiedChain ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedChain ? "Copied 3-Cut List" : "Copy 3-Cut Sequence"}</span>
            </button>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-3">
            {[
              { title: "Cut 01 · Establishing", list: SHOT_TEMPLATES.cut1, val: cut1, set: setCut1 },
              { title: "Cut 02 · Continuity Action", list: SHOT_TEMPLATES.cut2, val: cut2, set: setCut2 },
              { title: "Cut 03 · Macro / Hero Finish", list: SHOT_TEMPLATES.cut3, val: cut3, set: setCut3 },
            ].map((col) => (
              <div key={col.title} className="min-w-0 space-y-2.5 rounded-2xl border border-white/[0.08] bg-black/50 p-4">
                <p className="font-mono text-[11px] text-zinc-400 uppercase">{col.title}</p>
                {col.list.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => col.set(idx)}
                    className={`w-full rounded-xl border p-3 text-left font-mono text-[11px] leading-relaxed transition ${
                      col.val === idx
                        ? "border-amber-400/55 bg-amber-400/10 text-zinc-100"
                        : "border-white/[0.06] bg-white/[0.02] text-zinc-400 hover:border-white/20"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Prompt Packs Grid */}
        <h2 className="mt-16 text-2xl font-semibold text-white">Prompt Vault Editions</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {promptPacks.map((pack) => {
            const unlocked = isItemUnlocked(pack.id);
            const inCart = cart.some((c) => c.id === pack.id);
            const isFree = pack.priceInr === 0;
            return (
              <div key={pack.id} className="studio-card flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] text-amber-300">
                      {pack.badge}
                    </span>
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400">
                        <Unlock className="h-3 w-3" /> Unlocked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400">
                        <Lock className="h-3 w-3" /> Vault
                      </span>
                    )}
                  </div>
                  <Link to={`/product/${pack.slug}`} className="group mt-4 block">
                    <h3 className="text-lg font-semibold text-white transition group-hover:text-amber-300">
                      {pack.title}
                    </h3>
                  </Link>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-300">{pack.subtitle}</p>

                  {unlocked ? (
                    <div className="mt-4 space-y-2.5">
                      {unlocked.prompts.map((up) => (
                        <div key={up.title} className="rounded-xl border border-emerald-400/20 bg-black/60 p-3">
                          <p className="text-xs font-semibold text-emerald-300">{up.title}</p>
                          <p className="mt-1 font-mono text-[11px] break-words text-zinc-200">{up.prompt}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-white/[0.07] bg-black/60 p-3.5 font-mono text-[11px] break-words text-zinc-300">
                      {pack.previewPrompt}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
                  <span className="text-xl font-bold text-white">
                    {isFree ? "FREE" : `₹${pack.priceInr.toLocaleString("en-IN")}`}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/product/${pack.slug}`}
                      className="inline-flex min-h-10 items-center rounded-full border border-white/15 px-3 py-2 text-xs text-zinc-200 hover:bg-white/10"
                    >
                      Details
                    </Link>
                    {unlocked ? (
                      <a
                        href={unlocked.pdfUrl}
                        className="inline-flex min-h-10 items-center rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-black hover:bg-emerald-300"
                      >
                        Download PDF
                      </a>
                    ) : isFree ? (
                      <button
                        type="button"
                        onClick={() => {
                          setCheckoutItems([pack]);
                          navigate("/checkout");
                        }}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-semibold text-black hover:bg-amber-300"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Unlock Free</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addToCart(pack)}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-amber-200"
                      >
                        {inCart ? <Check className="h-3.5 w-3.5" /> : <ShoppingBag className="h-3.5 w-3.5" />}
                        <span>{inCart ? "In Bag" : "Add to Bag"}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-14">
          <TrustStrip />
        </div>
      </div>
    </div>
  );
}
