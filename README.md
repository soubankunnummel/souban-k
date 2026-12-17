# Muhammed Souban — Portfolio v3 (scroll-driven "orange thread" edition)

Next.js 14 (App Router) · React 18 · TypeScript · Tailwind · GSAP + ScrollTrigger · Lenis · Lucide.
Art direction follows the reference's *language* (huge condensed type, dark/light chapters, one orange thread that draws as you scroll) with your own content.

## Run
```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
npm run build && npm start
```

## How the thread works
- `src/components/animations/Thread.tsx` — scrubbed SVG stroke (dasharray/dashoffset) driven by ScrollTrigger. Markers, labels and the "pen" dot are HTML positioned with `getPointAtLength`, so they never distort. Scrolling up un-draws the line.
- `src/data/threads.ts` — all path geometry. Every section hands off at x = 70% of the page (hero → philosophy → capabilities → projects), and scroll ranges are chained so one thread finishes exactly where the next begins.
- To change a shape, edit the `d` strings; marker/label positions are fractions (0–1) along the path.

## Configure
- Contact links: `NEXT_PUBLIC_*` in `.env.local` (empty ones are hidden).
- Contact form: `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`. Until set, the form shows an honest error.
- Content: `src/data/*.ts`. Review `projects.ts` (Odoo features are marked VERIFY).
- Visit analytics: set `ANALYTICS_HASH_SECRET` to a random secret of at least 32 characters in Vercel and `.env.local` (generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`). Visitor IPs are never stored; daily salted hashes support approximate unique counts. Visit records expire after 90 days. The Studio Visits tab lets you exclude future visits from your current browser.

## Notes
- Reduced motion: Lenis, cursor and all GSAP are off; the thread renders fully drawn.
- Desktop ≥1024px gets the arc diagram; below that, capabilities become two vertical threads.
- Previews are labelled "Illustrative" — swap in real screenshots with `next/image` when approved.
