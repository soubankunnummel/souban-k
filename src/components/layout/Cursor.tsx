"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/** Thin orange ring that trails the pointer; becomes a VIEW disc over [data-cursor="view"]. Off on touch and reduced motion. */
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ring.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.style.display = "grid";
    gsap.set(el, { opacity: 0 });
    const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
    const move = (e: PointerEvent) => { x(e.clientX); y(e.clientY); gsap.to(el, { opacity: 1, duration: 0.3, overwrite: "auto" }); };
    const over = (e: PointerEvent) => {
      const view = (e.target as HTMLElement).closest('[data-cursor="view"]');
      gsap.to(el, { scale: view ? 3.1 : 1, backgroundColor: view ? "#FF452E" : "rgba(255,69,46,0)", duration: 0.3, ease: "power3.out" });
      if (text.current) gsap.to(text.current, { opacity: view ? 1 : 0, duration: 0.2 });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerover", over); };
  }, []);

  return (
    <div ref={ring} aria-hidden className="cursor-ring pointer-events-none fixed left-0 top-0 z-[60] hidden h-6 w-6 -ml-3 -mt-3 place-items-center rounded-full border border-accent">
      <span ref={text} className="mono text-[0.22rem] font-bold uppercase tracking-widest text-white opacity-0">View</span>
    </div>
  );
}
