import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, Check, CheckCircle2, Clock, Copy, Film, Play, Sparkles } from "lucide-react";
import { ACADEMY_LESSONS } from "../data/catalog";
import { useStudio } from "../context/StudioContext";
import { useStudioMotion } from "../hooks/useStudioMotion";
import { CinemaViewport } from "../components/CinemaViewport";
import { TrustStrip } from "../components/TrustStrip";

const PRESETS: Array<"noir" | "sanctuary" | "monolith" | "macro"> = ["noir", "sanctuary", "monolith", "macro", "noir"];

export function AcademyPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  useStudioMotion(containerRef, []);

  const navigate = useNavigate();
  const { catalog, addToCart, setCheckoutItems, completedLessons, toggleLessonComplete, isItemUnlocked } = useStudio();
  const [activeIdx, setActiveIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = "AI Filmmaking Academy — Dream CGI";
    }
  }, []);

  const activeLesson = ACADEMY_LESSONS[activeIdx];
  const masterclass = catalog.find((c) => c.id === "dreamcgi-masterclass-cohort");
  const unlocked = masterclass ? isItemUnlocked(masterclass.id) : undefined;
  const progressPct = Math.round((completedLessons.length / ACADEMY_LESSONS.length) * 100);

  const copyRecipe = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(activeLesson.promptRecipe);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div ref={containerRef} className="organimo-glow pt-24 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div
          data-motion="hero"
          className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end"
        >
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-[11px] text-amber-300">
              <BookOpen className="h-3.5 w-3.5" />
              <span>DREAM CGI ACADEMY PORTAL</span>
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Learn AI Filmmaking &amp;{" "}
              <span className="font-normal text-amber-300" style={{ fontFamily: "var(--font-script)" }}>
                Google Flow Direction
              </span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-zinc-300">
              Preview our structured studio curriculum below. Track lesson progress, study lens &amp; lighting breakdowns,
              and copy production recipes directly into Google Flow.
            </p>
          </div>

          {masterclass && (
            <div className="studio-card flex flex-wrap items-center gap-4 rounded-2xl px-5 py-3.5">
              <div>
                <p className="font-mono text-[10px] text-zinc-400 uppercase">Full 18-Module Cohort</p>
                <p className="text-lg font-bold text-white">
                  {unlocked ? "Unlocked in Library" : `₹${masterclass.priceInr.toLocaleString("en-IN")}`}
                </p>
              </div>
              {!unlocked && (
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutItems([masterclass]);
                    navigate("/checkout");
                  }}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-amber-200"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Enroll Now</span>
                </button>
              )}
              <Link
                to={`/product/${masterclass.slug}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-300 hover:text-sky-200"
              >
                <span>Syllabus</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Interactive Player + Sidebar */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Curriculum Sidebar */}
          <aside className="min-w-0 space-y-4 lg:col-span-4">
            <div className="studio-card rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-white">Sample Track Progress</span>
                <span className="font-mono text-amber-300">{progressPct}%</span>
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-sky-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {ACADEMY_LESSONS.map((lesson, idx) => {
                const isActive = idx === activeIdx;
                const isDone = completedLessons.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      isActive
                        ? "border-amber-400/50 bg-amber-400/10"
                        : "border-white/[0.08] bg-white/[0.02] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400">
                      <span>MODULE {lesson.number} · {lesson.flowTool}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {lesson.duration}
                      </span>
                    </div>
                    <div className="mt-2 flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-white">{lesson.title}</p>
                      {isDone && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Lesson Workspace */}
          <div className="min-w-0 space-y-6 lg:col-span-8">
            <div className="studio-card overflow-hidden rounded-3xl">
              <div className="relative aspect-[16/9] border-b border-white/[0.08] bg-black">
                <CinemaViewport preset={PRESETS[activeIdx] || "noir"} />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute inset-x-5 top-5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="rounded-full border border-white/15 bg-black/70 px-3 py-1 text-zinc-200 backdrop-blur-md">
                    {activeLesson.phase}
                  </span>
                  <span className="rounded-full border border-amber-400/30 bg-black/70 px-3 py-1 text-amber-300 backdrop-blur-md">
                    Lesson {activeLesson.number} · {activeLesson.duration}
                  </span>
                </div>
                <div className="absolute inset-x-5 bottom-5 flex flex-wrap items-end justify-between gap-4">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-300">
                      <Play className="h-3.5 w-3.5 fill-sky-300" />
                      {activeLesson.flowTool}
                    </span>
                    <h2 className="mt-1 text-xl font-semibold text-white sm:text-2xl">{activeLesson.title}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleLessonComplete(activeLesson.id)}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                      completedLessons.includes(activeLesson.id)
                        ? "bg-emerald-400 text-black"
                        : "border border-white/20 bg-black/70 text-white hover:bg-white/15"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{completedLessons.includes(activeLesson.id) ? "Completed" : "Mark Complete"}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-6 p-6 sm:p-8">
                <p className="text-sm leading-relaxed text-zinc-300">{activeLesson.summary}</p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/[0.08] bg-black/50 p-4">
                    <p className="font-mono text-[10px] text-zinc-400 uppercase">Camera &amp; Optics Spec</p>
                    <p className="mt-1.5 flex items-center gap-2 text-xs font-medium text-white">
                      <Film className="h-4 w-4 shrink-0 text-amber-300" />
                      <span>{activeLesson.cameraSpec}</span>
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.08] bg-black/50 p-4">
                    <p className="font-mono text-[10px] text-zinc-400 uppercase">Lighting Setup</p>
                    <p className="mt-1.5 text-xs font-medium text-white">{activeLesson.lightingSpec}</p>
                  </div>
                </div>

                {/* Lesson Prompt Recipe */}
                <div className="rounded-2xl border border-white/10 bg-black/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-amber-300 uppercase">Lesson Google Flow Prompt</span>
                    <button
                      type="button"
                      onClick={copyRecipe}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-amber-300"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copied ? "Copied" : "Copy Prompt"}</span>
                    </button>
                  </div>
                  <p className="mt-2.5 font-mono text-xs leading-relaxed break-words text-zinc-200">
                    {activeLesson.promptRecipe}
                  </p>
                </div>

                {/* Director Takeaways */}
                <div>
                  <p className="font-mono text-[11px] text-zinc-400 uppercase">Director Breakdown Notes</p>
                  <ul className="mt-3 space-y-2">
                    {activeLesson.directorNotes.map((note) => (
                      <li key={note} className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-300">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {masterclass && !unlocked && (
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-400/25 bg-amber-400/10 p-5">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Want all 18 HD modules, Resolve LUTs &amp; Prompt Vault?
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-300">
                        Includes lifetime updates + commercial client templates.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(masterclass)}
                      className="min-h-11 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-amber-200"
                    >
                      Add Masterclass to Bag · ₹{masterclass.priceInr.toLocaleString("en-IN")}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14">
          <TrustStrip />
        </div>
      </div>
    </div>
  );
}
