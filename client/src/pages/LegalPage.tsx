import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { FileCheck2, Scale, Shield, Sparkles } from "lucide-react";
import { useStudioMotion } from "../hooks/useStudioMotion";

type LegalTab = "terms" | "privacy" | "refunds" | "licenses";

const LEGAL_TABS: { id: LegalTab; to: string; label: string; icon: typeof Scale }[] = [
  { id: "terms", to: "/legal/terms", label: "Terms of Service", icon: Scale },
  { id: "privacy", to: "/legal/privacy", label: "Privacy Policy", icon: Shield },
  { id: "refunds", to: "/legal/refunds", label: "Digital Refund Policy", icon: Sparkles },
  { id: "licenses", to: "/legal/licenses", label: "Commercial License & Credits", icon: FileCheck2 },
];

const CC0_ASSETS = [
  {
    localPath: "client/public/assets/media/colorful-studio.png",
    sourceUrl: "https://cdn.polyhaven.com/asset_img/primary/colorful_studio.png?width=1200",
    creator: "Sergej Majboroda via Poly Haven",
    license: "CC0 1.0 Universal",
    usage: "Lighting & Color Psychology PDF + Studio atmosphere",
  },
  {
    localPath: "client/public/assets/media/neon-photostudio.png",
    sourceUrl: "https://cdn.polyhaven.com/asset_img/primary/neon_photostudio.png?width=1200",
    creator: "Poly Haven",
    license: "CC0 1.0 Universal",
    usage: "Google Flow Cinema Vault & Cyber-Noir pipeline",
  },
  {
    localPath: "client/public/assets/media/cinema-hall.png",
    sourceUrl: "https://cdn.polyhaven.com/asset_img/primary/cinema_hall.png?width=1200",
    creator: "Sergej Majboroda via Poly Haven",
    license: "CC0 1.0 Universal",
    usage: "Academy Masterclass & About studio showcase",
  },
  {
    localPath: "client/public/assets/media/cinema-lobby.png",
    sourceUrl: "https://cdn.polyhaven.com/asset_img/primary/cinema_lobby.png?width=1200",
    creator: "Sergej Majboroda via Poly Haven",
    license: "CC0 1.0 Universal",
    usage: "Director Bible PDF & Editorial Reader header",
  },
  {
    localPath: "client/public/assets/media/shanghai-bund-night.png",
    sourceUrl: "https://cdn.polyhaven.com/asset_img/primary/shanghai_bund.png?width=1200",
    creator: "Poly Haven",
    license: "CC0 1.0 Universal",
    usage: "Cyber-Noir / Sci-Fi night exterior visual",
  },
  {
    localPath: "client/public/assets/media/vintage-cinema-camera.png",
    sourceUrl: "https://cdn.polyhaven.com/asset_img/primary/Camera_01.png?width=1200",
    creator: "Rajil Jose Macatangay via Poly Haven",
    license: "CC0 1.0 Universal",
    usage: "Camera grammar & optics visual accent",
  },
  {
    localPath: "client/public/assets/media/studio-flood-lights.png",
    sourceUrl: "https://cdn.polyhaven.com/asset_img/primary/flood_lights.png?width=1200",
    creator: "James Ray Cock via Poly Haven",
    license: "CC0 1.0 Universal",
    usage: "Volumetric lighting & Commercial Set rig",
  },
  {
    localPath: "client/public/assets/media/filmstrip-projector.png",
    sourceUrl: "https://cdn.polyhaven.com/asset_img/primary/filmstrip_projector_8mm.png?width=1200",
    creator: "PeterM via Poly Haven",
    license: "CC0 1.0 Universal",
    usage: "Complete Director Bundle & Showcase emblem",
  },
];

const REPO_ASSETS = [
  {
    localPath: "client/public/images/brutalist-studio.jpg",
    origin: "Existing Dream CGI repository asset",
    license: "Dream CGI Studio Asset",
    usage: "Brutalist cliffside sanctuary & studio scenes",
  },
  {
    localPath: "client/public/images/macro-watch.jpg",
    origin: "Existing Dream CGI repository asset",
    license: "Dream CGI Studio Asset",
    usage: "Tourbillon macro commercial & masterclass cover",
  },
];

function resolveTabFromPath(pathname: string): LegalTab {
  if (pathname.endsWith("/privacy")) return "privacy";
  if (pathname.endsWith("/refunds")) return "refunds";
  if (pathname.endsWith("/licenses")) return "licenses";
  return "terms";
}

export function LegalPage({ initialTab }: { initialTab?: LegalTab }) {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  const { pathname } = useLocation();
  const activeTab = initialTab || resolveTabFromPath(pathname);

  useEffect(() => {
    if (typeof document !== "undefined") {
      const current = LEGAL_TABS.find((t) => t.id === activeTab);
      document.title = `${current?.label || "Legal"} — Dream CGI`;
    }
  }, [activeTab]);

  return (
    <div ref={containerRef} className="organimo-glow pt-24 pb-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div data-motion="hero" className="border-b border-white/[0.08] pb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 font-mono text-[11px] text-amber-300">
            <Scale className="h-3.5 w-3.5" />
            <span>DREAM CGI LEGAL &amp; LICENSING</span>
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Studio policies &amp;{" "}
            <span className="font-normal text-amber-300" style={{ fontFamily: "var(--font-script)" }}>
              open media credits
            </span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-zinc-300">
            Clear, independent governance for Dream CGI (<span className="text-white">www.dreamcgi.com</span>): terms of
            digital delivery, Razorpay checkout privacy, refund policy, commercial client rights, and CC0 asset
            attributions.
          </p>

          {/* Route-backed Tabs */}
          <nav aria-label="Legal sections" className="mt-6 flex flex-wrap gap-2">
            {LEGAL_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <Link
                  key={tab.id}
                  to={tab.to}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition ${
                    active
                      ? "border-white bg-white text-zinc-950"
                      : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Active Legal Content */}
        <div className="mt-10 space-y-6">
          {activeTab === "terms" && (
            <section className="studio-card space-y-4 rounded-3xl p-6 sm:p-8">
              <p className="font-mono text-xs text-amber-300 uppercase">Terms of Service · Effective 2026</p>
              <h2 className="text-2xl font-semibold text-white">1. Independent Studio &amp; Digital Access</h2>
              <p className="text-sm leading-relaxed text-zinc-300">
                Dream CGI (<code className="text-zinc-100">www.dreamcgi.com</code>) provides digital educational courses,
                searchable PDF playbooks, and Google Flow prompt packs. Purchases grant a perpetual, non-transferable
                license for the named buyer or single creative studio seat unless an agency multi-seat agreement is
                executed via <Link to="/contact" className="text-amber-300 underline">Contact</Link>.
              </p>
              <h3 className="pt-2 text-lg font-semibold text-white">2. Prohibited Redistribution</h3>
              <p className="text-sm leading-relaxed text-zinc-300">
                You may freely use all prompts, workflows, and techniques to produce unlimited commercial client films,
                brand spots, and social content. You may not resell, mirror, or redistribute the raw PDFs, course
                modules, or JSON prompt vaults as competing digital packs.
              </p>
              <h3 className="pt-2 text-lg font-semibold text-white">3. Pricing &amp; INR Checkout</h3>
              <p className="text-sm leading-relaxed text-zinc-300">
                All storefront prices are denominated in Indian Rupees (INR) and verified server-side prior to Razorpay
                authorization or free starter unlock.
              </p>
            </section>
          )}

          {activeTab === "privacy" && (
            <section className="studio-card space-y-4 rounded-3xl p-6 sm:p-8">
              <p className="font-mono text-xs text-sky-300 uppercase">Privacy Policy</p>
              <h2 className="text-2xl font-semibold text-white">Data Collection &amp; Payment Security</h2>
              <p className="text-sm leading-relaxed text-zinc-300">
                Dream CGI collects only the information necessary to fulfill your digital order and restore your library:
                your name, email address, and purchased item IDs. We never store raw card numbers, UPI PINs, or
                NetBanking credentials—all live payment processing is handled by Razorpay over encrypted TLS.
              </p>
              <h3 className="pt-2 text-lg font-semibold text-white">Browser Storage &amp; Order Restoration</h3>
              <p className="text-sm leading-relaxed text-zinc-300">
                Your shopping bag, unlocked library records, and Academy lesson progress are cached locally in your
                browser for instant access. You can restore purchases across devices anytime using your email on{" "}
                <Link to="/library" className="text-sky-300 underline">/library</Link>.
              </p>
            </section>
          )}

          {activeTab === "refunds" && (
            <section className="studio-card space-y-4 rounded-3xl p-6 sm:p-8">
              <p className="font-mono text-xs text-emerald-300 uppercase">Digital Refund Policy</p>
              <h2 className="text-2xl font-semibold text-white">Try Free First · Fair Resolution Guarantee</h2>
              <p className="text-sm leading-relaxed text-zinc-300">
                Because Dream CGI delivers DRM-free PDFs and raw JSON prompt vaults instantaneously upon purchase,
                completed digital downloads are generally non-refundable once signed download links have been generated.
              </p>
              <p className="text-sm leading-relaxed text-zinc-300">
                To ensure complete confidence before purchasing, we provide the{" "}
                <Link to="/product/free-google-flow-starter-pdf" className="text-amber-300 underline">
                  ₹0 Google Flow Quickstart PDF
                </Link>
                , full sample chapters on <Link to="/playbooks" className="text-amber-300 underline">/playbooks</Link>,
                and 5 playable preview modules on{" "}
                <Link to="/academy" className="text-amber-300 underline">/academy</Link>. Duplicate charges or billing
                errors are refunded 100% within 5–7 business days via Razorpay.
              </p>
            </section>
          )}

          {activeTab === "licenses" && (
            <div className="space-y-6">
              <section className="studio-card space-y-4 rounded-3xl p-6 sm:p-8">
                <p className="font-mono text-xs text-emerald-300 uppercase">Commercial Client License</p>
                <h2 className="text-2xl font-semibold text-white">100% Commercial Client Rights</h2>
                <p className="text-sm leading-relaxed text-zinc-300">
                  Every prompt recipe, camera-blocking template, and workflow inside Dream CGI courses, PDFs, and
                  prompt vaults includes worldwide commercial rights for paid client advertisements, brand campaigns,
                  YouTube channels, SaaS launches, and film festival submissions—with zero ongoing royalties.
                </p>
              </section>

              <section className="studio-card rounded-3xl p-6 sm:p-8">
                <p className="font-mono text-xs text-amber-300 uppercase">Open Media &amp; CC0 1.0 Attribution</p>
                <h2 className="mt-1 text-2xl font-semibold text-white">
                  Sourced Poly Haven CC0 1.0 &amp; Studio Media Credits
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                  All external visual assets are bundled locally under <code className="text-zinc-100">client/public/assets/media/</code>{" "}
                  and licensed under{" "}
                  <a
                    href="https://polyhaven.com/license"
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-300 underline"
                  >
                    CC0 1.0 Universal (Public Domain Dedication)
                  </a>{" "}
                  from Poly Haven.
                </p>

                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 font-mono text-[10px] text-zinc-400 uppercase">
                        <th className="py-3 pr-4">Local Asset Path</th>
                        <th className="py-3 pr-4">Creator / Source</th>
                        <th className="py-3 pr-4">License</th>
                        <th className="py-3">Storefront Usage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] text-zinc-300">
                      {CC0_ASSETS.map((asset) => (
                        <tr key={asset.localPath}>
                          <td className="py-3 pr-4 font-mono text-[11px] text-sky-300">{asset.localPath}</td>
                          <td className="py-3 pr-4">
                            <a
                              href={asset.sourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="hover:text-amber-300 hover:underline"
                            >
                              {asset.creator}
                            </a>
                          </td>
                          <td className="py-3 pr-4 font-mono text-[11px] text-emerald-300">{asset.license}</td>
                          <td className="py-3">{asset.usage}</td>
                        </tr>
                      ))}
                      {REPO_ASSETS.map((asset) => (
                        <tr key={asset.localPath}>
                          <td className="py-3 pr-4 font-mono text-[11px] text-amber-300">{asset.localPath}</td>
                          <td className="py-3 pr-4">{asset.origin}</td>
                          <td className="py-3 pr-4 font-mono text-[11px] text-zinc-200">{asset.license}</td>
                          <td className="py-3">{asset.usage}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
