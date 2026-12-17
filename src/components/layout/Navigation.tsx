"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { X } from "lucide-react";
import { navItems, navAlias } from "@/data/navigation";
import { profile } from "@/data/profile";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Navigation() {
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const ids = [...navItems.map((n) => n.id), ...Object.keys(navAlias)];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(navAlias[e.target.id] ?? e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    const top = document.getElementById("top");
    const tio = new IntersectionObserver(([e]) => e.isIntersecting && setActive(""), { rootMargin: "-45% 0px -50% 0px" });
    if (top) tio.observe(top);
    return () => { io.disconnect(); tio.disconnect(); };
  }, []);

  const openMenu = () => { setVisible(true); setOpen(true); };
  const closeMenu = () => {
    setOpen(false);
    const p = panel.current;
    if (!p || reduced()) return setVisible(false);
    gsap.to(p, { opacity: 0, duration: 0.25, onComplete: () => setVisible(false) });
  };

  useEffect(() => {
    const p = panel.current;
    if (!visible || !open || !p || reduced()) return;
    gsap.fromTo(p, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    gsap.fromTo(p.querySelectorAll("[data-mlink]"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.07, delay: 0.1, duration: 0.6, ease: "power3.out" });
  }, [visible, open]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("menu-toggle", { detail: open }));
    document.body.style.overflow = open ? "hidden" : "";
    [document.querySelector("main"), document.querySelector("footer"), bar.current].forEach((el) => el?.toggleAttribute("inert", open));
    if (!open) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { closeMenu(); menuBtn.current?.focus(); }
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("a, button");
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <>
      {/* Difference blend keeps the bar readable over both dark and light chapters. */}
      <header ref={bar} className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-[clamp(20px,2.6vw,44px)] py-5 text-white mix-blend-difference md:py-7">
        <a href="#top" aria-label={`${profile.name}, back to top`} className="font-display text-[1.7rem] font-extrabold leading-none tracking-[-0.08em]">{profile.monogram}</a>
        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex gap-[clamp(28px,4.4vw,72px)]">
            {navItems.map((n) => (
              <li key={n.id}>
                <a href={n.href ?? `#${n.id}`} aria-current={active === n.id ? "true" : undefined}
                  className={`label !text-[0.7rem] font-semibold !tracking-[0.2em] border-b pb-1 transition-opacity ${active === n.id ? "border-white" : "border-transparent opacity-80 hover:opacity-100"}`}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button ref={menuBtn} onClick={openMenu} aria-haspopup="dialog" aria-expanded={open} className="label !tracking-[0.2em] md:hidden">Menu</button>
      </header>

      {visible && (
        <div ref={panel} role="dialog" aria-modal="true" aria-label="Menu" className="theme-dark fixed inset-0 z-[55] flex flex-col bg-bg px-6 py-5 text-fg md:hidden">
          <div className="flex items-center justify-between">
            <span className="font-display text-[1.7rem] font-extrabold tracking-[-0.08em]">{profile.monogram}</span>
            <button ref={closeBtn} onClick={() => { closeMenu(); menuBtn.current?.focus(); }} className="label flex items-center gap-2 !tracking-[0.2em]"><X size={14} aria-hidden /> Close</button>
          </div>
          <ul className="my-auto">
            {navItems.map((n) => (
              <li key={n.id} data-mlink className="border-b border-line">
                <a href={n.href ?? `#${n.id}`} onClick={() => closeMenu()} className="display block py-4 text-[13vw]">{n.label}</a>
              </li>
            ))}
          </ul>
          <p className="label text-fg2">{profile.location}</p>
        </div>
      )}
    </>
  );
}
