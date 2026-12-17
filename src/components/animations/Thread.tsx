"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export interface ThreadMarker {
  at: number;
  kind?: "ring" | "dot" | "ringdot";
  size?: number;
}

export interface ThreadLabel {
  at: number;
  text: string;
  sub?: string;
  big?: boolean;
  side?: "l" | "r";
  dx?: number;
  dy?: number;
}

export interface ThreadPath {
  d: string;
  from?: number;
  to?: number;
  initial?: number;
  intro?: boolean;
  tip?: boolean;
  markers?: ThreadMarker[];
  labels?: ThreadLabel[];
}

interface Props {
  w: number;
  h: number;
  paths: ThreadPath[];
  className?: string;
  start?: string;
  end?: string;
  scrub?: number;
  stretchY?: boolean;
}

const COLOR = "#FF452E";

export default function Thread({
  w,
  h,
  paths,
  className = "",
  start = "top bottom",
  end = "bottom bottom",
  scrub = 0.8,
  stretchY = true,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [boxH, setBoxH] = useState(h);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const scope = root.closest<HTMLElement>("[data-thread-scope]") ?? root.parentElement;
    if (!scope || !stretchY) return;

    const updateSize = () => {
      const rect = scope.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setBoxH(Math.max(h, Math.round((rect.height / rect.width) * w)));
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(scope);
    window.addEventListener("resize", updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, [w, h, stretchY]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const scope = root.closest<HTMLElement>("[data-thread-scope]") ?? root.parentElement!;
    const pathEls = Array.from(root.querySelectorAll<SVGPathElement>("[data-tpath]"));
    const lens = pathEls.map((p) => p.getTotalLength());

    const place = (el: HTMLElement, pi: number, at: number) => {
      const pt = pathEls[pi].getPointAtLength(lens[pi] * at);
      el.style.left = `${(pt.x / w) * 100}%`;
      el.style.top = `${(pt.y / boxH) * 100}%`;
    };

    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-tmark],[data-tlabel]"));
    items.forEach((el) => place(el, +el.dataset.p!, +el.dataset.at!));

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      pathEls.forEach((p, i) => {
        p.style.strokeDasharray = `${lens[i]}`;
        p.style.strokeDashoffset = `${lens[i]}`;
      });

      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: scope, start, end, scrub },
        });
        const tips: { el: HTMLElement; i: number }[] = [];

        paths.forEach((pd, i) => {
          const s = pd.from ?? 0;
          const e = pd.to ?? 1;
          const ini = pd.initial ?? 0;
          const len = lens[i];

          tl.fromTo(
            pathEls[i],
            { strokeDashoffset: len * (1 - ini) },
            { strokeDashoffset: 0, duration: e - s },
            s
          );

          if (ini > 0 && pd.intro) {
            gsap.fromTo(
              pathEls[i],
              { strokeDashoffset: len },
              { strokeDashoffset: len * (1 - ini), duration: 1.4, delay: 0.5, ease: "power2.out" }
            );
          }

          root.querySelectorAll<HTMLElement>(`[data-p="${i}"]`).forEach((el) => {
            const at = +el.dataset.at!;
            if (el.dataset.tip) {
              tips.push({ el, i });
              return;
            }
            if (at <= ini) {
              if (pd.intro) {
                gsap.from(el, { scale: 0, opacity: 0, duration: 0.5, delay: 0.5, ease: "back.out(2)" });
              }
              return;
            }
            const t = s + ((e - s) * (at - ini)) / (1 - ini || 1);
            if (el.dataset.tlabel !== undefined) {
              tl.fromTo(
                el,
                { opacity: 0, x: el.dataset.side === "l" ? 12 : -12 },
                { opacity: 1, x: 0, duration: 0.05, ease: "power2.out" },
                t
              );
            } else {
              tl.fromTo(
                el,
                { scale: 0, opacity: 0 },
                { scale: 1, opacity: 1, duration: 0.04, ease: "back.out(2)" },
                t
              );
            }
          });
        });

        if (tips.length) {
          tl.eventCallback("onUpdate", () => {
            tips.forEach(({ el, i }) => {
              const drawn = lens[i] - (gsap.getProperty(pathEls[i], "strokeDashoffset") as number);
              if (drawn < lens[i] * 0.002 || drawn > lens[i] * 0.998) {
                el.style.opacity = "0";
                return;
              }
              const pt = pathEls[i].getPointAtLength(drawn);
              el.style.opacity = "1";
              el.style.left = `${(pt.x / w) * 100}%`;
              el.style.top = `${(pt.y / boxH) * 100}%`;
            });
          });
        }

        items.forEach((el) => {
          if (el.dataset.tlabel !== undefined) {
            gsap.set(el, { yPercent: -50, xPercent: el.dataset.side === "l" ? -100 : 0 });
          }
        });
      }, root);

      return () => ctx.revert();
    });

    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boxH]);

  return (
    <div
      ref={ref}
      aria-hidden
      className={`pointer-events-none ${className}`}
      style={stretchY ? { height: "100%" } : { aspectRatio: `${w} / ${h}` }}
    >
      <svg
        viewBox={`0 0 ${w} ${boxH}`}
        preserveAspectRatio={stretchY ? "none" : "xMidYMin meet"}
        className="absolute inset-0 h-full w-full overflow-visible"
        fill="none"
        stroke={COLOR}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {paths.map((p, i) => (
          <path key={i} d={p.d} data-tpath />
        ))}
      </svg>
      {paths.map((p, i) => (
        <span key={`g${i}`}>
          {(p.markers ?? []).map((m, j) => {
            const s = m.size ?? (m.kind === "dot" ? 8 : 20);
            return (
              <span
                key={j}
                data-tmark
                data-p={i}
                data-at={m.at}
                className="absolute rounded-full"
                style={{
                  width: s,
                  height: s,
                  marginLeft: -s / 2,
                  marginTop: -s / 2,
                  border: m.kind === "dot" ? "none" : `1.5px solid ${COLOR}`,
                  background: m.kind === "dot" ? COLOR : "transparent",
                }}
              >
                {m.kind === "ringdot" && (
                  <span
                    className="absolute left-1/2 top-1/2 h-[5px] w-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                    style={{ background: COLOR }}
                  />
                )}
              </span>
            );
          })}
          {(p.labels ?? []).map((l, j) => (
            <span
              key={j}
              data-tlabel
              data-side={l.side ?? "r"}
              data-p={i}
              data-at={l.at}
              className={`absolute whitespace-nowrap ${l.side === "l" ? "text-right" : "text-left"}`}
              style={{
                marginLeft: (l.side === "l" ? -1 : 1) * (l.dx ?? 18),
                marginTop: l.dy ?? 0,
              }}
            >
              <span
                className={`mono block tracking-tight text-fg ${
                  l.big ? "text-[clamp(0.78rem,1.55vw,1.55rem)]" : "text-[clamp(0.6rem,1vw,0.85rem)]"
                }`}
              >
                {l.text}
              </span>
              {l.sub && (
                <span className="mt-1 block text-[clamp(0.62rem,1vw,0.95rem)] leading-snug text-fg2">
                  {l.sub}
                </span>
              )}
            </span>
          ))}
          {p.tip && (
            <span
              data-tmark
              data-tip="1"
              data-p={i}
              data-at={0}
              className="absolute h-2 w-2 rounded-full"
              style={{ background: COLOR, marginLeft: -4, marginTop: -4, opacity: 0 }}
            />
          )}
        </span>
      ))}
    </div>
  );
}
