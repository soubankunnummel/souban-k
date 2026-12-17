"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Entrance: eyebrow → headline lines rise out of their clips → supporting text. Then each line drifts at its own rate on scroll. */
export default function HeroMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap
          .timeline({ defaults: { ease: "power4.out" } })
          .from("[data-hline]", { yPercent: 108, duration: 1.1, stagger: 0.09 })
          .from("[data-h-fade]", { opacity: 0, y: 14, duration: 0.7, stagger: 0.1, ease: "power3.out" }, "-=0.6");
        gsap.utils.toArray<HTMLElement>("[data-hline]").forEach((el) => {
          const i = Number(el.dataset.i ?? 0);
          gsap.to(el, { y: -(6 + i * 9), ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true } });
        });
      }, root);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} id="top" data-thread-scope className={className}>
      {children}
    </section>
  );
}
