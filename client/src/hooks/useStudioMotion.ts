import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

let scrollTriggerRegistered = false;
if (typeof window !== "undefined" && !scrollTriggerRegistered) {
  gsap.registerPlugin(ScrollTrigger);
  scrollTriggerRegistered = true;
}

/**
 * GSAP + ScrollTrigger choreography hook with reduced-motion & SSR guards.
 * Supported markers inside containerRef:
 *  - [data-motion="hero"]    : Immediate above-the-fold staggered entrance
 *  - [data-motion="reveal"]  : Scroll-triggered entrance (once: true)
 *  - [data-motion="stagger"] : Container whose [data-motion-item] / children stagger on scroll
 */
export function useStudioMotion(
  containerRef: RefObject<HTMLElement | null>,
  deps: unknown[] = []
): void {
  useGSAP(
    () => {
      if (typeof window === "undefined" || !containerRef.current) return;

      if (!scrollTriggerRegistered) {
        gsap.registerPlugin(ScrollTrigger);
        scrollTriggerRegistered = true;
      }

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: "(min-width: 768px)",
          isMobile: "(max-width: 767px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { reduceMotion } = context.conditions ?? {};
          const root = containerRef.current;
          if (!root) return;

          const heroEls = Array.from(root.querySelectorAll<HTMLElement>('[data-motion="hero"]'));
          const revealEls = Array.from(root.querySelectorAll<HTMLElement>('[data-motion="reveal"]'));
          const staggerContainers = Array.from(
            root.querySelectorAll<HTMLElement>('[data-motion="stagger"]')
          );

          if (reduceMotion) {
            const allTargets = [
              ...heroEls,
              ...revealEls,
              ...staggerContainers.flatMap((container) => {
                const items = Array.from(
                  container.querySelectorAll<HTMLElement>("[data-motion-item]")
                );
                return items.length > 0 ? items : (Array.from(container.children) as HTMLElement[]);
              }),
            ];
            if (allTargets.length > 0) {
              gsap.set(allTargets, { opacity: 1, clearProps: "transform" });
            }
            return;
          }

          if (heroEls.length > 0) {
            gsap.from(heroEls, {
              opacity: 0,
              y: 18,
              duration: 0.55,
              stagger: 0.08,
              ease: "power3.out",
              clearProps: "transform,opacity",
            });
          }

          for (const el of revealEls) {
            gsap.from(el, {
              opacity: 0,
              y: 22,
              duration: 0.55,
              ease: "power2.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                once: true,
              },
            });
          }

          for (const container of staggerContainers) {
            const items = Array.from(
              container.querySelectorAll<HTMLElement>("[data-motion-item]")
            );
            const targets =
              items.length > 0 ? items : (Array.from(container.children) as HTMLElement[]);
            if (targets.length === 0) continue;

            gsap.from(targets, {
              opacity: 0,
              y: 20,
              duration: 0.5,
              stagger: 0.08,
              ease: "power2.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: container,
                start: "top 88%",
                once: true,
              },
            });
          }
        }
      );

      return () => {
        mm.revert();
      };
    },
    { scope: containerRef, dependencies: deps, revertOnUpdate: true }
  );
}

export default useStudioMotion;
