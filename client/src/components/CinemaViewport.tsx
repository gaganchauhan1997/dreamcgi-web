import { useEffect, useRef } from "react";

export type CinemaPreset = "noir" | "monolith" | "macro" | "sanctuary";

export interface CinemaViewportProps {
  preset?: CinemaPreset;
  className?: string;
}

const PRESETS: Record<
  CinemaPreset,
  {
    bgTop: string;
    bgBot: string;
    beamA: string;
    beamB: string;
    flare: string;
    horizon: number;
  }
> = {
  noir: {
    bgTop: "#05070d",
    bgBot: "#090d16",
    beamA: "rgba(56, 189, 248, 0.34)",
    beamB: "rgba(245, 158, 11, 0.32)",
    flare: "rgba(125, 211, 252, 0.55)",
    horizon: 0.66,
  },
  monolith: {
    bgTop: "#090608",
    bgBot: "#150c09",
    beamA: "rgba(249, 115, 22, 0.38)",
    beamB: "rgba(129, 140, 248, 0.25)",
    flare: "rgba(251, 191, 36, 0.55)",
    horizon: 0.62,
  },
  macro: {
    bgTop: "#070709",
    bgBot: "#110f14",
    beamA: "rgba(251, 191, 36, 0.36)",
    beamB: "rgba(244, 63, 94, 0.24)",
    flare: "rgba(253, 224, 71, 0.5)",
    horizon: 0.58,
  },
  sanctuary: {
    bgTop: "#050912",
    bgBot: "#0b111e",
    beamA: "rgba(167, 139, 250, 0.30)",
    beamB: "rgba(245, 158, 11, 0.28)",
    flare: "rgba(196, 181, 253, 0.45)",
    horizon: 0.64,
  },
};

/**
 * Lightweight 2D procedural cinema viewport & SSR/WebGL fallback.
 * Respects prefers-reduced-motion (renders single crisp frame without RAF loop).
 */
export function CinemaViewport({ preset = "noir", className = "" }: CinemaViewportProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    const cfg = PRESETS[preset];
    const particles = Array.from({ length: 42 }, (_, idx) => ({
      x: ((idx * 73) % 1000) / 1000,
      y: ((idx * 137) % 1000) / 1000,
      r: 0.7 + (idx % 4) * 0.45,
      vx: 0.00018 + (idx % 5) * 0.00008,
      vy: -0.00012 - (idx % 3) * 0.00005,
      alpha: 0.2 + (idx % 5) * 0.12,
    }));

    const drawFrame = (time: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width * dpr));
      const h = Math.max(180, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const t = reduceMotion ? 0 : time * 0.0006;

      // Sky / Soundstage Backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, cfg.bgTop);
      bgGrad.addColorStop(cfg.horizon, cfg.bgBot);
      bgGrad.addColorStop(1, "#040406");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Volumetric Light Beam A
      const bxA = w * (0.34 + Math.sin(t * 0.7) * 0.04);
      const beamAGrad = ctx.createRadialGradient(bxA, h * 0.12, 8, bxA, h * 0.48, w * 0.52);
      beamAGrad.addColorStop(0, cfg.beamA);
      beamAGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = beamAGrad;
      ctx.beginPath();
      ctx.moveTo(bxA - w * 0.04, 0);
      ctx.lineTo(bxA + w * 0.04, 0);
      ctx.lineTo(bxA + w * 0.34, h * cfg.horizon);
      ctx.lineTo(bxA - w * 0.34, h * cfg.horizon);
      ctx.closePath();
      ctx.fill();

      // Volumetric Light Beam B
      const bxB = w * (0.68 + Math.cos(t * 0.55) * 0.05);
      const beamBGrad = ctx.createRadialGradient(bxB, h * 0.2, 6, bxB, h * 0.55, w * 0.45);
      beamBGrad.addColorStop(0, cfg.beamB);
      beamBGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = beamBGrad;
      ctx.beginPath();
      ctx.moveTo(bxB - w * 0.03, 0);
      ctx.lineTo(bxB + w * 0.03, 0);
      ctx.lineTo(bxB + w * 0.28, h * cfg.horizon);
      ctx.lineTo(bxB - w * 0.28, h * cfg.horizon);
      ctx.closePath();
      ctx.fill();

      // Focal Subject Silhouette
      const cx = w * 0.5;
      const hy = h * cfg.horizon;
      ctx.save();
      if (preset === "macro") {
        ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
        ctx.lineWidth = 2.2 * dpr;
        ctx.beginPath();
        ctx.arc(cx, hy - h * 0.16, h * 0.16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.18)";
        ctx.lineWidth = 1 * dpr;
        ctx.beginPath();
        ctx.arc(cx, hy - h * 0.16, h * 0.11, t, t + Math.PI * 1.45);
        ctx.stroke();
      } else if (preset === "monolith") {
        const floatY = reduceMotion ? 0 : Math.sin(t * 1.3) * h * 0.02;
        ctx.fillStyle = "rgba(9, 9, 13, 0.94)";
        ctx.strokeStyle = "rgba(251, 146, 60, 0.45)";
        ctx.lineWidth = 1.5 * dpr;
        const mw = w * 0.09;
        const mh = h * 0.34;
        ctx.fillRect(cx - mw / 2, hy - mh - h * 0.08 + floatY, mw, mh);
        ctx.strokeRect(cx - mw / 2, hy - mh - h * 0.08 + floatY, mw, mh);
      } else {
        ctx.fillStyle = "#040406";
        const figH = h * 0.24;
        ctx.beginPath();
        ctx.arc(cx, hy - figH, figH * 0.11, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx - figH * 0.16, hy - figH * 0.85);
        ctx.lineTo(cx + figH * 0.16, hy - figH * 0.85);
        ctx.lineTo(cx + figH * 0.24, hy);
        ctx.lineTo(cx - figH * 0.24, hy);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Reflective stage floor
      const floorGrad = ctx.createLinearGradient(0, hy, 0, h);
      floorGrad.addColorStop(0, "rgba(255,255,255,0.06)");
      floorGrad.addColorStop(0.15, "rgba(15,15,20,0.85)");
      floorGrad.addColorStop(1, "#040406");
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, hy, w, h - hy);

      // Subtle horizon reflection streak
      const flareGrad = ctx.createLinearGradient(w * 0.15, hy, w * 0.85, hy);
      flareGrad.addColorStop(0, "rgba(0,0,0,0)");
      flareGrad.addColorStop(0.5, cfg.flare);
      flareGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = flareGrad;
      ctx.fillRect(w * 0.15, hy - 1 * dpr, w * 0.7, 2 * dpr);

      // Drifting atmospheric motes
      for (const p of particles) {
        if (!reduceMotion) {
          p.x = (p.x + p.vx) % 1;
          p.y = (p.y + p.vy + 1) % 1;
        }
        ctx.fillStyle = `rgba(255, 245, 230, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h * cfg.horizon, p.r * dpr, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduceMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    if (reduceMotion) {
      drawFrame(0);
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [preset]);

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[#070709] ${className}`}
      style={{
        backgroundImage:
          "radial-gradient(60% 60% at 35% 30%, rgba(56,189,248,0.14), transparent 70%), radial-gradient(50% 50% at 70% 45%, rgba(245,158,11,0.14), transparent 70%)",
      }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

export default CinemaViewport;
