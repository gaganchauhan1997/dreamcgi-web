import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Layers, Sparkles } from "lucide-react";
import { HeroStudio } from "../components/HeroStudio";
import { MarketplaceSection } from "../components/MarketplaceSection";
import { PillarsSection } from "../components/PillarsSection";
import { TestimonialsAndFaq } from "../components/TestimonialsAndFaq";
import { TrustStrip } from "../components/TrustStrip";
import { WorkflowsShowcase } from "../components/WorkflowsShowcase";
import { useStudio } from "../context/StudioContext";
import { useStudioMotion } from "../hooks/useStudioMotion";

const STUDIO_METRICS = [
  { value: "10,000+", label: "AI Directors & Creators" },
  { value: "180+", label: "Google Flow Shot Blueprints" },
  { value: "142", label: "Pages of PDF Playbooks" },
  { value: "100%", label: "Commercial Client Rights" },
];

export function HomePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  const navigate = useNavigate();
  const { catalog, cart, addToCart, setInspectedItem, setCheckoutItems, grabFreeKit } = useStudio();

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = "Dream CGI — AI Filmmaking Academy, PDF Playbooks & Google Flow Prompt Packs";
    }
  }, []);

  const scrollToMarketplace = () => {
    if (typeof document === "undefined") return;
    document.getElementById("marketplace")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div ref={containerRef}>
      <HeroStudio onExploreStore={scrollToMarketplace} onGrabFreeKit={grabFreeKit} />

      {/* Persistent Trust Strip */}
      <section className="border-t border-white/[0.06] bg-[#0D0E12]/70 py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <TrustStrip />
        </div>
      </section>

      {/* Authority Metrics Bar */}
      <section data-motion="stagger" className="border-y border-white/[0.06] bg-black/50 py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          {STUDIO_METRICS.map((m) => (
            <div key={m.label} data-motion-item className="text-center md:text-left">
              <p className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{m.value}</p>
              <p className="mt-1 font-mono text-[11px] text-zinc-400 uppercase">{m.label}</p>
            </div>
          ))}
        </div>
      </section>

      <PillarsSection />

      <MarketplaceSection
        items={catalog}
        cartIds={cart.map((c) => c.id)}
        onAddToCart={addToCart}
        onInspectItem={setInspectedItem}
        onQuickCheckout={(item) => setCheckoutItems([item])}
      />

      <WorkflowsShowcase />

      <TestimonialsAndFaq />

      {/* Final Conversion CTA */}
      <section data-motion="reveal" className="border-t border-white/[0.06] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="studio-card organimo-glow relative overflow-hidden rounded-3xl p-8 sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-8">
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-[11px] text-amber-300">
                  <Layers className="h-3.5 w-3.5" />
                  <span>ALL-ACCESS STUDIO BUNDLE · SAVE 36%</span>
                </span>
                <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Ready to direct your next commercial film with{" "}
                  <span className="font-normal text-amber-300" style={{ fontFamily: "var(--font-script)" }}>
                    zero guesswork?
                  </span>
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300">
                  Start free with our 18-page Google Flow Quickstart PDF, or unlock the Complete AI Film Director Studio
                  Bundle and apply <code className="font-mono text-amber-300">DREAM20</code> at checkout.
                </p>
              </div>
              <div className="flex flex-col gap-3 lg:col-span-4">
                <Link
                  to="/store"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200"
                >
                  <span>Browse Full Storefront</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    grabFreeKit();
                    navigate("/checkout");
                  }}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-6 py-3 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/20"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Unlock Free Starter PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
