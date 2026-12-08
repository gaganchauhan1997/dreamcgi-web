import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Quote } from "lucide-react";
import { FAQS, TESTIMONIALS } from "../data/catalog";
import { useStudioMotion } from "../hooks/useStudioMotion";

export function TestimonialsAndFaq() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useStudioMotion(containerRef);

  return (
    <div ref={containerRef}>
      {/* Director Testimonials */}
      <section className="relative border-t border-white/[0.06] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-motion="reveal" className="text-center">
            <p className="font-mono text-xs tracking-widest text-amber-300 uppercase">
              Creator Proof
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Built for directors who{" "}
              <span
                className="font-normal text-amber-200"
                style={{ fontFamily: "var(--font-script)" }}
              >
                ship real client work
              </span>
            </h2>
          </div>

          <div data-motion="stagger" className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <blockquote
                key={t.name}
                data-motion-item
                className="studio-card flex min-w-0 flex-col justify-between rounded-3xl p-6"
              >
                <div>
                  <Quote className="h-5 w-5 text-amber-400/80" />
                  <p className="mt-4 text-sm leading-relaxed text-zinc-200">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-6 border-t border-white/[0.06] pt-4">
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="font-mono text-[11px] text-zinc-400">{t.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="relative border-t border-white/[0.06] py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div data-motion="reveal" className="text-center">
            <p className="font-mono text-xs tracking-widest text-sky-300 uppercase">Questions</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Frequently asked questions
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="studio-card overflow-hidden rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-medium text-white">{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-zinc-300 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-amber-300" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/[0.06] px-5 py-4 text-xs leading-relaxed text-zinc-300">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/faq"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-5 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/25 hover:text-white"
            >
              <span>Browse Full FAQ &amp; Licensing Answers</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default TestimonialsAndFaq;
