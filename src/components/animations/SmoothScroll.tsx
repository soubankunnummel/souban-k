"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Lenis wired to GSAP's ticker. Native scrolling is kept for reduced-motion users and touch devices. */
export default function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href")!;
      const target = hash === "#top" ? 0 : document.querySelector<HTMLElement>(hash);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.2 });
      history.replaceState(null, "", hash === "#top" ? location.pathname : hash);
    };
    const onMenu = (e: Event) => ((e as CustomEvent<boolean>).detail ? lenis.stop() : lenis.start());
    const onResize = () => ScrollTrigger.refresh();

    document.addEventListener("click", onClick);
    window.addEventListener("menu-toggle", onMenu);
    window.addEventListener("load", onResize);

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("menu-toggle", onMenu);
      window.removeEventListener("load", onResize);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
