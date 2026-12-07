import { HeroStudio } from "../components/HeroStudio";
import { MarketplaceSection } from "../components/MarketplaceSection";
import { PillarsSection } from "../components/PillarsSection";
import { TestimonialsAndFaq } from "../components/TestimonialsAndFaq";
import { WorkflowsShowcase } from "../components/WorkflowsShowcase";
import { useStudio } from "../context/StudioContext";

const STUDIO_METRICS = [
  { value: "10,000+", label: "AI Directors & Creators" },
  { value: "180+", label: "Google Flow Shot Blueprints" },
  { value: "142", label: "Pages of PDF Playbooks" },
  { value: "100%", label: "Commercial Client Rights" },
];

export function HomePage() {
  const { catalog, cart, addToCart, setInspectedItem, setCheckoutItems, grabFreeKit } = useStudio();

  const scrollToMarketplace = () => {
    document.getElementById("marketplace")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <HeroStudio onExploreStore={scrollToMarketplace} onGrabFreeKit={grabFreeKit} />

      {/* Authority Metrics Bar */}
      <section className="border-y border-white/[0.06] bg-black/50 py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          {STUDIO_METRICS.map((m) => (
            <div key={m.label} className="text-center md:text-left">
              <p className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{m.value}</p>
              <p className="mt-1 font-mono text-[11px] text-zinc-400 uppercase">{m.label}</p>
            </div>
          ))}
        </div>
      </section>

      <PillarsSection />
      <WorkflowsShowcase />
      <MarketplaceSection
        items={catalog}
        cartIds={cart.map((c) => c.id)}
        onAddToCart={addToCart}
        onInspectItem={setInspectedItem}
        onQuickCheckout={(item) => setCheckoutItems([item])}
      />
      <TestimonialsAndFaq />
    </>
  );
}
