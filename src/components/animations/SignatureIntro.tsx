"use client";

import { useEffect, useState, type TransitionEvent } from "react";

const name = "MUHAMMED SOUBAN";

export default function SignatureIntro() {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(false);
      return;
    }

    let domReady = document.readyState !== "loading";
    let fontsReady = false;
    let pageLoaded = document.readyState === "complete";
    let mounted = true;

    const updateProgress = () => {
      if (!mounted) return;
      const completedResources =
        Number(domReady) + 1 + Number(fontsReady) + Number(pageLoaded);
      setProgress(Math.round((completedResources / 4) * 100));
    };

    const onDomReady = () => {
      domReady = true;
      updateProgress();
    };
    const onPageLoad = () => {
      pageLoaded = true;
      updateProgress();
    };

    document.addEventListener("DOMContentLoaded", onDomReady, { once: true });
    window.addEventListener("load", onPageLoad, { once: true });
    document.fonts.ready.then(() => {
      fontsReady = true;
      updateProgress();
    });

    updateProgress();

    return () => {
      mounted = false;
      document.removeEventListener("DOMContentLoaded", onDomReady);
      window.removeEventListener("load", onPageLoad);
    };
  }, []);

  const handleUnderlineTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.propertyName === "transform" && progress === 100) {
      setLeaving(true);
    }
  };

  const handleOverlayTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (
      event.target === event.currentTarget &&
      event.propertyName === "opacity" &&
      leaving
    ) {
      setVisible(false);
    }
  };

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Loading portfolio"
      onTransitionEnd={handleOverlayTransitionEnd}
      data-leaving={leaving}
      className="signature-intro fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050505] px-6 text-[#F2F0E9]"
    >
      <div className="w-full max-w-[42rem]">
        <div className="mb-5 flex items-center justify-between gap-4">
          <span className="label text-white/55">MUHAMMED SOUBAN</span>
          <span
            className="mono min-w-[4ch] text-right text-sm tabular-nums text-[#FF452E]"
            aria-live="polite"
          >
            {progress}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Essential page resources"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="h-px w-full overflow-hidden bg-white/15"
        >
          <div
            className="h-full bg-[#FF452E] transition-[width] duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-10 overflow-hidden pb-3">
          <h1 className="sr-only">{name}</h1>
          <p
            aria-hidden="true"
            className="signature-intro__name whitespace-nowrap text-center text-[clamp(2.4rem,10vw,6rem)] leading-none text-[#F2F0E9]"
            style={{
              clipPath: `inset(0 ${100 - progress}% 0 0)`,
              fontFamily: '"Caveat Variable", cursive',
            }}
          >
            {name}
          </p>
        </div>

        <div className="mt-2 flex justify-center">
          <div
            aria-hidden="true"
            className="signature-intro__underline h-px w-[min(72vw,28rem)] bg-[#FF452E]"
            style={{ transform: `scaleX(${progress === 100 ? 1 : 0})` }}
            onTransitionEnd={handleUnderlineTransitionEnd}
          />
        </div>
      </div>
    </div>
  );
}
