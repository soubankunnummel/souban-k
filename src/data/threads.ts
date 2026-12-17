import type { ThreadPath } from "@/components/animations/Thread";

export const heroDesktop: ThreadPath[] = [
  {
    d: "M90 138 C250 108 420 128 560 178 C690 225 760 262 700 292 C650 318 585 285 610 255 C650 215 800 300 560 332 C380 354 190 384 100 428 C20 476 30 570 120 596 C300 640 520 548 760 548 C960 548 1120 540 1200 548 C1290 556 1330 610 1280 650 C1230 690 1130 660 1140 600 C1146 640 1100 700 1070 750 C1040 800 1020 835 1008 900",
    initial: 0.07,
    intro: true,
    tip: true,
    markers: [
      { at: 0, kind: "dot", size: 9 },
      { at: 0.55, kind: "ring", size: 28 },
      { at: 0.8, kind: "dot", size: 5 },
      { at: 0.98, kind: "ringdot", size: 24 },
    ],
  },
];

export const heroMobile: ThreadPath[] = [
  {
    d: "M30 90 C140 70 260 90 330 130 C380 160 340 215 280 205 C220 195 300 270 150 262 C60 256 20 320 40 380 C60 440 200 420 330 440 C385 452 380 520 320 520 C260 520 250 470 300 480 C350 490 300 600 230 650 C200 672 190 720 195 800",
    initial: 0.08,
    intro: true,
    tip: true,
    markers: [
      { at: 0, kind: "dot", size: 8 },
      { at: 0.5, kind: "ring", size: 22 },
      { at: 1, kind: "ringdot", size: 22 },
    ],
  },
];

export const bulb: ThreadPath[] = [
  {
    d: "M310 0 C312 160 308 320 314 470 C316 530 352 550 356 500 C360 455 385 425 450 390 C510 358 535 310 510 250 C480 175 400 140 310 140 C210 140 110 200 90 290 C75 370 110 430 170 470 C205 495 220 520 220 548 L220 580 C220 680 310 700 310 790 C310 830 310 865 310 900",
    markers: [
      { at: 0.272, kind: "dot", size: 8 },
      { at: 0.837, kind: "ringdot", size: 24 },
    ],
    labels: [
      { at: 0.425, text: "INTENT", dx: 22 },
      { at: 0.676, text: "INTERACTION", side: "l", dx: 22 },
      { at: 0.837, text: "SYSTEMS", side: "l", dx: 26 },
    ],
  },
];

export const capHeader: ThreadPath[] = [
  {
    d: "M1008 0 C1008 45 1020 95 1075 105 C1180 120 1320 95 1385 135 C1410 155 1405 540 1380 580 C1345 615 240 585 85 605 C50 612 52 628 58 640",
    markers: [
      { at: 0.763, kind: "ring", size: 24 },
      { at: 0.2, kind: "dot", size: 6 },
    ],
  },
];

export const CIRCLE = { cx: 600, cy: 470, r: 340 };

export const capArc = (nodes: number): ThreadPath[] => {
  const left: ThreadPath = {
    d: "M600 130 A340 340 0 0 0 600 810",
    from: 0.2,
    to: 0.88,
    markers: Array.from({ length: nodes }, (_, k) => ({
      at: (k + 0.5) / nodes,
      kind: "ringdot" as const,
      size: 16,
    })),
  };
  const right: ThreadPath = {
    d: "M600 130 A340 340 0 0 1 600 810",
    from: 0.2,
    to: 0.88,
    markers: left.markers,
  };
  return [
    {
      d: "M48 0 C48 45 55 85 95 92 C240 110 470 72 575 98 C598 104 600 118 600 130",
      from: 0,
      to: 0.2,
      markers: [{ at: 1, kind: "dot", size: 8 }],
    },
    left,
    right,
    {
      d: "M600 810 C600 865 650 895 725 905 C795 915 840 945 840 1000",
      from: 0.88,
      to: 1,
      markers: [{ at: 0.45, kind: "ringdot", size: 24 }],
    },
  ];
};

export const projectThreads: ThreadPath[][] = [
  [
    {
      d: "M1008 0 C1008 110 860 250 700 300 C520 356 300 340 250 450 C205 548 330 600 420 560 C510 520 450 430 380 470 C330 500 360 600 560 700 C760 800 1008 770 1008 900",
      markers: [
        { at: 0.58, kind: "ring", size: 22 },
        { at: 0.3, kind: "dot", size: 6 },
      ],
    },
  ],
  [
    {
      d: "M1008 0 C1008 110 1180 250 1260 330 C1340 410 1290 520 1190 520 C1090 520 1100 430 1170 440 C1240 450 1260 620 1100 720 C1040 760 1008 810 1008 900",
      markers: [
        { at: 0.55, kind: "ring", size: 22 },
        { at: 0.25, kind: "dot", size: 6 },
      ],
    },
  ],
];
