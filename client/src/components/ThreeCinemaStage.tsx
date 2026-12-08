import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { CinemaViewport, type CinemaPreset } from "./CinemaViewport";

export interface ThreeCinemaStageProps {
  preset?: CinemaPreset;
  className?: string;
  variant?: "hero" | "card";
}

interface PresetPalette {
  primary: number;
  secondary: number;
  mote: number;
  rim: number;
  bgTint: string;
}

const PRESET_PALETTES: Record<CinemaPreset, PresetPalette> = {
  noir: {
    primary: 0x38bdf8,
    secondary: 0xf59e0b,
    mote: 0xbae6fd,
    rim: 0x7dd3fc,
    bgTint:
      "radial-gradient(65% 60% at 35% 30%, rgba(56, 189, 248, 0.16), transparent 70%), radial-gradient(55% 55% at 75% 65%, rgba(245, 158, 11, 0.16), transparent 70%)",
  },
  monolith: {
    primary: 0xf97316,
    secondary: 0x818cf8,
    mote: 0xfdba74,
    rim: 0xfbbf24,
    bgTint:
      "radial-gradient(65% 60% at 35% 35%, rgba(249, 115, 22, 0.18), transparent 70%), radial-gradient(55% 55% at 70% 65%, rgba(129, 140, 248, 0.15), transparent 70%)",
  },
  macro: {
    primary: 0xfbbf24,
    secondary: 0xf43f5e,
    mote: 0xfef08a,
    rim: 0xfde047,
    bgTint:
      "radial-gradient(60% 60% at 50% 40%, rgba(251, 191, 36, 0.18), transparent 70%), radial-gradient(50% 50% at 75% 70%, rgba(244, 63, 94, 0.14), transparent 70%)",
  },
  sanctuary: {
    primary: 0xa78bfa,
    secondary: 0xf59e0b,
    mote: 0xddd6fe,
    rim: 0xc4b5fd,
    bgTint:
      "radial-gradient(65% 60% at 40% 35%, rgba(167, 139, 250, 0.16), transparent 70%), radial-gradient(55% 55% at 70% 65%, rgba(245, 158, 11, 0.15), transparent 70%)",
  },
};

/**
 * Lightweight Three.js Anamorphic Optical Prism / Lens Aperture Rig.
 * - Caps DPR at 2
 * - Obeys prefers-reduced-motion (renders 1 static frame)
 * - Falls back silently to <CinemaViewport> if WebGL or window is unavailable
 * - Properly disposes geometries, materials, observers, and renderer on unmount
 */
export function ThreeCinemaStage({
  preset = "noir",
  className = "",
  variant = "hero",
}: ThreeCinemaStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const palette = PRESET_PALETTES[preset];

  useEffect(() => {
    if (typeof window === "undefined") return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let rafId = 0;
    let resizeObserver: ResizeObserver | null = null;

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerTarget.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerTarget.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const handlePointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });

      const gl = renderer.getContext();
      if (!gl) {
        throw new Error("WebGL context unavailable");
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      const initialWidth = Math.max(300, container.clientWidth || 640);
      const initialHeight = Math.max(180, container.clientHeight || 360);
      renderer.setSize(initialWidth, initialHeight, false);

      scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        42,
        initialWidth / initialHeight,
        0.1,
        100
      );
      camera.position.set(0, 0, variant === "card" ? 5.6 : 5.0);

      // Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
      scene.add(ambientLight);

      const keyLight = new THREE.PointLight(palette.primary, 18, 25);
      keyLight.position.set(3.2, 2.4, 3.6);
      scene.add(keyLight);

      const fillLight = new THREE.PointLight(palette.secondary, 15, 25);
      fillLight.position.set(-3.4, -2.0, 2.8);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(palette.rim, 1.4);
      rimLight.position.set(0, 3, -4);
      scene.add(rimLight);

      // Central Anamorphic Optical Prism / Lens Aperture Rig
      const rigGroup = new THREE.Group();
      scene.add(rigGroup);

      // Outer Wireframe Icosahedron Prism
      const outerGeo = new THREE.IcosahedronGeometry(variant === "card" ? 1.0 : 1.12, 1);
      const outerMat = new THREE.MeshStandardMaterial({
        color: palette.primary,
        emissive: palette.primary,
        emissiveIntensity: 0.32,
        wireframe: true,
        transparent: true,
        opacity: 0.52,
      });
      const outerPrism = new THREE.Mesh(outerGeo, outerMat);
      rigGroup.add(outerPrism);

      // Inner Glass Core Icosahedron
      const coreGeo = new THREE.IcosahedronGeometry(variant === "card" ? 0.62 : 0.7, 0);
      const coreMat = new THREE.MeshPhysicalMaterial({
        color: 0x0b0c12,
        emissive: palette.secondary,
        emissiveIntensity: 0.25,
        roughness: 0.14,
        metalness: 0.35,
        transmission: 0.45,
        transparent: true,
        opacity: 0.88,
        flatShading: true,
      });
      const innerCore = new THREE.Mesh(coreGeo, coreMat);
      rigGroup.add(innerCore);

      // Dual Torus Lens Aperture Rings
      const outerRingGeo = new THREE.TorusGeometry(
        variant === "card" ? 1.48 : 1.62,
        0.022,
        16,
        72
      );
      const outerRingMat = new THREE.MeshStandardMaterial({
        color: palette.secondary,
        emissive: palette.secondary,
        emissiveIntensity: 0.45,
        metalness: 0.85,
        roughness: 0.2,
      });
      const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
      outerRing.rotation.x = Math.PI * 0.36;
      outerRing.rotation.y = Math.PI * 0.14;
      rigGroup.add(outerRing);

      const innerRingGeo = new THREE.TorusGeometry(
        variant === "card" ? 1.2 : 1.32,
        0.015,
        16,
        64
      );
      const innerRingMat = new THREE.MeshStandardMaterial({
        color: palette.primary,
        emissive: palette.primary,
        emissiveIntensity: 0.5,
        metalness: 0.8,
        roughness: 0.25,
      });
      const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
      innerRing.rotation.x = -Math.PI * 0.28;
      innerRing.rotation.z = Math.PI * 0.2;
      rigGroup.add(innerRing);

      // 140 Floating Atmospheric Light Motes
      const moteCount = 140;
      const motePositions = new Float32Array(moteCount * 3);
      for (let i = 0; i < moteCount; i++) {
        // Deterministic pseudo-random spread for crisp consistent framing
        const seedA = Math.sin(i * 12.9898) * 43758.5453;
        const seedB = Math.sin(i * 78.233) * 19341.123;
        const seedC = Math.sin(i * 39.425) * 31415.926;
        const rx = seedA - Math.floor(seedA);
        const ry = seedB - Math.floor(seedB);
        const rz = seedC - Math.floor(seedC);
        motePositions[i * 3] = (rx - 0.5) * 8.2;
        motePositions[i * 3 + 1] = (ry - 0.5) * 4.8;
        motePositions[i * 3 + 2] = (rz - 0.5) * 5.0;
      }
      const motesGeo = new THREE.BufferGeometry();
      motesGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
      const motesMat = new THREE.PointsMaterial({
        color: palette.mote,
        size: variant === "card" ? 0.036 : 0.042,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const motes = new THREE.Points(motesGeo, motesMat);
      scene.add(motes);

      const handleResize = () => {
        if (!renderer || !container) return;
        const w = Math.max(240, container.clientWidth);
        const h = Math.max(150, container.clientHeight);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        if (reduceMotion && scene) {
          renderer.render(scene, camera);
        }
      };

      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(container);
      }

      if (reduceMotion) {
        rigGroup.rotation.set(0.24, 0.42, 0.08);
        renderer.render(scene, camera);
      } else {
        container.addEventListener("pointermove", handlePointerMove, { passive: true });
        container.addEventListener("pointerleave", handlePointerLeave, { passive: true });

        let elapsed = 0;
        let lastTime = performance.now();

        const animate = (now: number) => {
          const dt = Math.min(0.05, (now - lastTime) / 1000);
          lastTime = now;
          elapsed += dt;

          pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.06;
          pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.06;

          rigGroup.rotation.y = elapsed * 0.28 + pointerCurrent.x * 0.42;
          rigGroup.rotation.x = Math.sin(elapsed * 0.35) * 0.14 - pointerCurrent.y * 0.28;

          outerPrism.rotation.y = elapsed * 0.18;
          innerCore.rotation.x = -elapsed * 0.32;
          innerCore.rotation.z = elapsed * 0.22;

          outerRing.rotation.z = elapsed * 0.24;
          innerRing.rotation.z = -elapsed * 0.31;

          motes.rotation.y = elapsed * 0.045 + pointerCurrent.x * 0.08;
          motes.rotation.x = pointerCurrent.y * 0.05;

          if (renderer && scene) {
            renderer.render(scene, camera);
          }
          rafId = requestAnimationFrame(animate);
        };

        rafId = requestAnimationFrame(animate);
      }
    } catch {
      setWebglFailed(true);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);

      if (scene) {
        scene.traverse((obj) => {
          if (
            obj instanceof THREE.Mesh ||
            obj instanceof THREE.Points ||
            obj instanceof THREE.LineSegments
          ) {
            obj.geometry?.dispose();
            const mat = obj.material;
            if (Array.isArray(mat)) {
              for (const m of mat) m.dispose();
            } else {
              mat?.dispose();
            }
          }
        });
      }
      renderer?.dispose();
    };
  }, [palette, variant]);

  if (typeof window === "undefined" || webglFailed) {
    return <CinemaViewport preset={preset} className={className} />;
  }

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden bg-[#06070b] ${className}`}
      style={{ backgroundImage: palette.bgTint }}
      aria-hidden="true"
    >
      {/* Subtle optical horizon glow */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

export default ThreeCinemaStage;
