"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { gsap } from "gsap";

export default function SignatureIntro() {
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<SVGRectElement>(null);
  const flourishRef = useRef<SVGPathElement>(null);
  const skipButtonRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const previousOverflowRef = useRef<string | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const finishIntro = () => {
    if (previousOverflowRef.current !== null) {
      document.body.style.overflow = previousOverflowRef.current;
      previousOverflowRef.current = null;
    }
    setVisible(false);
    const previousFocus = previousFocusRef.current;
    if (previousFocus && previousFocus !== document.body && previousFocus.isConnected) {
      previousFocus.focus();
    }
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(false);
      return;
    }

    const overlay = overlayRef.current;
    const reveal = revealRef.current;
    const flourish = flourishRef.current;
    if (!overlay || !reveal || !flourish) return;

    previousOverflowRef.current = document.body.style.overflow;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    setReady(true);

    const flourishLength = flourish.getTotalLength();
    gsap.set(reveal, { attr: { width: 0 } });
    gsap.set(flourish, {
      strokeDasharray: flourishLength,
      strokeDashoffset: flourishLength,
    });

    const timeline = gsap.timeline({
      delay: 0.2,
      onComplete: finishIntro,
    });
    timelineRef.current = timeline;
    timeline
      .to(reveal, { attr: { width: 1400 }, duration: 2.7, ease: "power1.inOut" })
      .to(flourish, { strokeDashoffset: 0, duration: 0.9, ease: "power2.out" }, "-=0.15")
      .to({}, { duration: 0.35 })
      .to(overlay, { yPercent: -100, duration: 0.9, ease: "power3.inOut" });

    return () => {
      timeline.kill();
      if (previousOverflowRef.current !== null) {
        document.body.style.overflow = previousOverflowRef.current;
        previousOverflowRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (ready) skipButtonRef.current?.focus();
  }, [ready]);

  const skipIntro = () => {
    timelineRef.current?.kill();
    timelineRef.current = null;
    finishIntro();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      skipIntro();
    } else if (event.key === "Tab") {
      event.preventDefault();
      skipButtonRef.current?.focus();
    }
  };

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="signature-intro-title"
      onKeyDown={handleKeyDown}
      className="signature-intro fixed inset-0 z-[100] flex items-center justify-center bg-[#050505] text-[#ff452e]"
    >
      <h1 id="signature-intro-title" className="sr-only">
        Welcome to the portfolio of Muhammed Souban
      </h1>
      <svg
        aria-hidden="true"
        viewBox="0 0 1400 300"
        className="w-[92vw] max-w-[1400px] overflow-visible"
      >
        <defs>
          <clipPath id="signature-intro-reveal" clipPathUnits="userSpaceOnUse">
            <rect ref={revealRef} x="0" y="0" width="0" height="300" />
          </clipPath>
        </defs>
        <g clipPath="url(#signature-intro-reveal)">
          <text
            x="700"
            y="190"
            textAnchor="middle"
            textLength="1260"
            lengthAdjust="spacingAndGlyphs"
            fontFamily="Caveat Variable, cursive"
            fontSize="184"
            fontWeight="500"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            Muhammed Souban
          </text>
          <path
            ref={flourishRef}
            d="M 40 205 C 205 201, 328 210, 472 199 S 700 204, 842 196 S 1080 205, 1360 191"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </g>
      </svg>
      <button
        ref={skipButtonRef}
        type="button"
        disabled={!ready}
        onClick={skipIntro}
        className="label absolute bottom-8 rounded-full border border-white/20 px-5 py-3 text-[0.65rem] text-white/75 transition-colors hover:border-[#ff452e] hover:text-[#ff452e]"
      >
        Skip intro
      </button>
    </div>
  );
}
