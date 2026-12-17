"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface Props {
  as?: "section" | "div";
  id?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Scroll-driven motion for everything inside, controlled by data attributes:
 *  data-reveal        fade + rise
 *  data-stagger       children enter in sequence
 *  data-mask-group    words slide up out of a mask (headlines)
 *  data-line          horizontal line draws in
 *  data-line-y        vertical line progresses with scroll
 *  data-words         words brighten as you scroll
 *  data-preview       product preview timeline (uses data-p-* attributes)
 * Content is fully visible when JS is off or reduced motion is requested.
 */
export default function Reveal({ as = "div", id, className, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const Tag = as as "div";

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const q = <T extends HTMLElement>(s: string) => gsap.utils.toArray<T>(s);
        const once = (el: Element, start = "top 88%") => ({ trigger: el, start, once: true });

        q("[data-reveal]").forEach((el) =>
          gsap.from(el, { opacity: 0, y: 28, duration: 0.8, ease: "power3.out", scrollTrigger: once(el) })
        );
        q("[data-stagger]").forEach((g) =>
          gsap.from(g.children, { opacity: 0, y: 20, duration: 0.6, stagger: 0.09, ease: "power3.out", scrollTrigger: once(g, "top 86%") })
        );
        q("[data-mask-group]").forEach((g) =>
          gsap.from(g.querySelectorAll("[data-mask]"), { yPercent: 110, duration: 0.85, stagger: 0.05, ease: "power4.out", scrollTrigger: once(g, "top 90%") })
        );
        q("[data-sline-group]").forEach((g) => {
          const lines = g.querySelectorAll("[data-sline]");
          gsap.from(lines, { yPercent: 108, duration: 1, stagger: 0.1, ease: "power4.out", scrollTrigger: once(g, "top 80%") });
          lines.forEach((el, i) => gsap.fromTo(el.parentElement!, { x: 0 }, { x: (i % 2 ? 1 : -1) * 2.2 + "vw", ease: "none", scrollTrigger: { trigger: g, start: "top bottom", end: "bottom top", scrub: true } }));
        });
        q("[data-line]").forEach((el) =>
          gsap.from(el, { scaleX: 0, transformOrigin: "left center", duration: 1.1, ease: "power2.inOut", scrollTrigger: once(el, "top 92%") })
        );
        q("[data-line-y]").forEach((el) =>
          gsap.from(el, {
            scaleY: 0, transformOrigin: "top center", ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top 70%", end: "bottom 65%", scrub: true },
          })
        );
        q("[data-words]").forEach((el) =>
          gsap.fromTo(el.querySelectorAll("[data-word]"), { opacity: 0.18 }, {
            opacity: 1, stagger: 0.12, ease: "none",
            scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 60%", scrub: true },
          })
        );

        // Each product preview animates according to what that product does.
        q("[data-preview]").forEach((el) => {
          const tl = gsap.timeline({ defaults: { ease: "power3.out" }, scrollTrigger: once(el, "top 78%") });
          const has = (s: string) => el.querySelector(s);
          tl.from(el, { opacity: 0, scale: 0.96, y: 24, duration: 0.8 });
          if (has("[data-p-fade]")) tl.from(el.querySelectorAll("[data-p-fade]"), { opacity: 0, duration: 0.7 }, "-=0.4");
          if (has("[data-p-row]")) tl.from(el.querySelectorAll("[data-p-row]"), { opacity: 0, x: -14, duration: 0.45, stagger: 0.1 }, "-=0.4");
          if (has("[data-p-bar]")) tl.from(el.querySelectorAll("[data-p-bar]"), { scaleX: 0, transformOrigin: "left center", duration: 0.6, stagger: 0.12 }, "-=0.5");
          if (has("[data-p-pop]")) tl.from(el.querySelectorAll("[data-p-pop]"), { scale: 0.6, opacity: 0, duration: 0.4, stagger: 0.12, ease: "back.out(2)" }, "-=0.2");
          if (has("[data-p-hl]")) tl.from(el.querySelectorAll("[data-p-hl]"), { scaleX: 0, transformOrigin: "left center", duration: 0.7, stagger: 0.2 }, "-=0.1");
        });
      }, root);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <Tag ref={ref as never} id={id} className={className}>
      {children}
    </Tag>
  );
}
