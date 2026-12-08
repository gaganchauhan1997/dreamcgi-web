import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, Layers, ShoppingBag, Sparkles, Tag } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { useStudioMotion } from "../hooks/useStudioMotion";
import { TrustStrip } from "../components/TrustStrip";

export function PricingPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  const navigate = useNavigate();
  const { catalog, coupons, couponCode, applyCoupon, addToCart, grabFreeKit, isBundleUnlocked, setCheckoutItems } =
    useStudio();

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = "Bundles & Pricing — Dream CGI";
    }
  }, []);

  const bundles = catalog.filter((i) => i.type === "bundle");
  const vault = catalog.find((i) => i.id === "flow-cinema-vault-v3");
  const masterclass = catalog.find((i) => i.id === "dreamcgi-masterclass-cohort");

  const tiers = [
    {
      name: "Starter Flow Kit",
      slug: "free-google-flow-starter-pdf",
      price: "FREE",
      subtitle: "Test our Google Flow structure & DRM-free PDF layout risk-free.",
      features: [
        "Instant downloadable 18-page Quickstart PDF",
        "10 signature camera-blocked Google Flow prompts",
        "Wide -> Medium -> Macro sequence guide",
      ],
      cta: "Unlock Free Kit",
      highlight: false,
      action: () => {
        grabFreeKit();
        navigate("/checkout");
      },
    },
    {
      name: "Google Flow Prompt Vault",
      slug: vault?.slug || "google-flow-cinema-vault-v3",
      price: vault ? `₹${vault.priceInr.toLocaleString("en-IN")}` : "₹1,499",
      subtitle: "For AI filmmakers & ad creators shipping client work fast.",
      features: [
        "120+ modular Google Flow & Veo shot blueprints",
        "Character Seed & Reference Continuity guide",
        "Commercial Macro, Cyber-Noir & Sci-Fi recipes",
        "JSON Prompt Vault export + searchable PDF",
      ],
      cta: "Add Prompt Vault to Bag",
      highlight: true,
      action: () => vault && addToCart(vault),
    },
    {
      name: "All-Access Masterclass",
      slug: masterclass?.slug || "dreamcgi-ai-filmmaking-masterclass",
      price: masterclass ? `₹${masterclass.priceInr.toLocaleString("en-IN")}` : "₹3,999",
      subtitle: "Complete 18-module academy + project breakdowns + lifetime updates.",
      features: [
        "18 HD studio production modules (6.5 hours)",
        "Real client ad case studies (watch, auto, SaaS)",
        "DaVinci Resolve ACEScct halation & sound sync",
        "Client pitching & commercial pricing templates",
      ],
      cta: "Add Masterclass to Bag",
      highlight: false,
      action: () => masterclass && addToCart(masterclass),
    },
  ];

  return (
    <div ref={containerRef} className="organimo-glow pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-motion="hero" className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-[11px] text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>ONE-TIME PAYMENT · STUDIO BUNDLES &amp; TIERS</span>
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Studio bundles &amp; transparent{" "}
            <span className="font-normal text-amber-300" style={{ fontFamily: "var(--font-script)" }}>
              INR pricing
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-zinc-300">
            Pay once via Razorpay (UPI, Cards, NetBanking). Keep every PDF playbook, JSON Prompt Vault, and Masterclass
            update forever with zero monthly subscriptions.
          </p>

          {/* Coupon Quick-Apply Bar */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400">
              <Tag className="h-3.5 w-3.5 text-amber-300" />
              <span>Studio Coupons:</span>
            </span>
            {coupons.map((c) => {
              const active = couponCode.toUpperCase() === c.code;
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => applyCoupon(c.code)}
                  className={`min-h-9 rounded-full border px-3.5 py-1 font-mono text-xs transition ${
                    active
                      ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300"
                      : "border-amber-400/30 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20"
                  }`}
                >
                  {active ? `✓ ${c.code} Active` : `Apply ${c.code} (${c.discountPercent}% Off)`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Discounted Studio Bundles */}
        {bundles.length > 0 && (
          <section data-motion="reveal" className="mt-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-emerald-300 uppercase">Best Value · Save up to 36%</p>
                <h2 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">Discounted Studio Bundles</h2>
              </div>
              <Link to="/store?type=bundle" className="text-xs font-medium text-amber-300 hover:text-amber-200">
                View Bundles in Store →
              </Link>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              {bundles.map((bundle) => {
                const savingsInr = Math.max(0, bundle.originalPriceInr - bundle.priceInr);
                const unlocked = isBundleUnlocked(bundle);
                return (
                  <article
                    key={bundle.id}
                    className="studio-card flex flex-col justify-between overflow-hidden rounded-3xl border-amber-400/35 p-6 sm:p-8"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-300">
                          <Layers className="h-3.5 w-3.5" />
                          <span>{bundle.badge}</span>
                        </span>
                        {savingsInr > 0 && (
                          <span className="font-mono text-xs font-semibold text-amber-300">
                            Save ₹{savingsInr.toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>

                      <Link to={`/product/${bundle.slug}`} className="group mt-4 block">
                        <h3 className="text-xl font-semibold text-white transition group-hover:text-amber-300 sm:text-2xl">
                          {bundle.title}
                        </h3>
                      </Link>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-300">{bundle.subtitle}</p>

                      <ul className="mt-5 space-y-2.5 border-t border-white/[0.08] pt-5">
                        {(bundle.deliverables || bundle.highlights).map((line) => (
                          <li key={line} className="flex items-start gap-2.5 text-xs text-zinc-200">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                      <div>
                        <span className="text-3xl font-bold text-white">
                          ₹{bundle.priceInr.toLocaleString("en-IN")}
                        </span>
                        {bundle.originalPriceInr > bundle.priceInr && (
                          <span className="ml-2 text-xs text-zinc-400 line-through">
                            ₹{bundle.originalPriceInr.toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                          to={`/product/${bundle.slug}`}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10"
                        >
                          <span>Inspect Bundle</span>
                        </Link>
                        {unlocked ? (
                          <Link
                            to="/library"
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-emerald-400 px-5 py-2 text-xs font-semibold text-black hover:bg-emerald-300"
                          >
                            <span>Open in Library</span>
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setCheckoutItems([bundle]);
                              navigate("/checkout");
                            }}
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-amber-400 px-5 py-2 text-xs font-semibold text-black transition hover:bg-amber-300"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span>Unlock Bundle</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Standalone Tiers */}
        <section data-motion="stagger" className="mt-16">
          <h2 className="text-2xl font-semibold text-white">Individual Studio Releases</h2>
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                data-motion-item
                className={`studio-card flex flex-col justify-between rounded-3xl p-7 ${
                  tier.highlight ? "border-amber-400/50 ring-1 ring-amber-400/30" : ""
                }`}
              >
                <div>
                  <p className="font-mono text-xs text-amber-300 uppercase">{tier.name}</p>
                  <p className="mt-3 text-4xl font-bold text-white">{tier.price}</p>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-300">{tier.subtitle}</p>

                  <ul className="mt-6 space-y-3 border-t border-white/[0.08] pt-6">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-xs text-zinc-200">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 space-y-2.5">
                  <button
                    type="button"
                    onClick={tier.action}
                    className={`min-h-11 w-full rounded-full py-3 text-xs font-semibold transition ${
                      tier.highlight
                        ? "bg-amber-400 text-black hover:bg-amber-300"
                        : "bg-white text-black hover:bg-amber-200"
                    }`}
                  >
                    {tier.cta}
                  </button>
                  <Link
                    to={`/product/${tier.slug}`}
                    className="block text-center text-xs text-zinc-400 hover:text-amber-300"
                  >
                    View full details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-12">
          <TrustStrip />
        </div>

        <div className="studio-card mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6 sm:p-8">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Need multi-seat team licensing or custom AI commercial production?
            </h2>
            <p className="mt-1 text-xs text-zinc-300">
              Book a custom studio brief or agency training session directly with Dream CGI.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/15"
          >
            <span>Contact Studio Team</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
