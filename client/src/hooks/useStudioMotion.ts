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
 * GSAP + ScrollTrigger choreography hook with reduced-motion, SSR,
 * and nested-container deduplication guards.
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

          const unclaimed = (el: HTMLElement) => el.dataset.motionBound !== "1";

          const heroEls = Array.from(root.querySelectorAll<HTMLElement>('[data-motion="hero"]')).filter(unclaimed);
          const revealEls = Array.from(root.querySelectorAll<HTMLElement>('[data-motion="reveal"]')).filter(unclaimed);
          const staggerContainers = Array.from(
            root.querySelectorAll<HTMLElement>('[data-motion="stagger"]')
          ).filter(unclaimed);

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
              gsap.set(allTargets, { opacity: 1, clearProps: "transform,opacity" });
            }
            return;
          }

          if (heroEls.length > 0) {
            heroEls.forEach((el) => {
              el.dataset.motionBound = "1";
            });
            gsap.fromTo(
              heroEls,
              { opacity: 0, y: 18 },
              {
                opacity: 1,
                y: 0,
                duration: 0.55,
                stagger: 0.08,
                ease: "power3.out",
                clearProps: "transform,opacity",
              }
            );
          }

          for (const el of revealEls) {
            el.dataset.motionBound = "1";
            gsap.fromTo(
              el,
              { opacity: 0, y: 20 },
              {
                opacity: 1,
                y: 0,
                duration: 0.55,
                ease: "power2.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: el,
                  start: "top 92%",
                  once: true,
                },
              }
            );
          }

          for (const container of staggerContainers) {
            container.dataset.motionBound = "1";
            const items = Array.from(
              container.querySelectorAll<HTMLElement>("[data-motion-item]")
            );
            const targets =
              items.length > 0 ? items : (Array.from(container.children) as HTMLElement[]);
            if (targets.length === 0) continue;

            gsap.fromTo(
              targets,
              { opacity: 0, y: 18 },
              {
                opacity: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.07,
                ease: "power2.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: container,
                  start: "top 92%",
                  once: true,
                },
              }
            );
          }

          requestAnimationFrame(() => {
            ScrollTrigger.refresh();
          });
        }
      );

      return () => {
        mm.revert();
        const root = containerRef.current;
        if (root) {
          root
            .querySelectorAll<HTMLElement>("[data-motion-bound]")
            .forEach((el) => delete el.dataset.motionBound);
        }
      };
    },
    { scope: containerRef, dependencies: deps, revertOnUpdate: true }
  );
}

export default useStudioMotion;
