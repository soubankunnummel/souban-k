import type { Metadata, Viewport } from "next";
import "@fontsource-variable/caveat";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import SmoothScroll from "@/components/animations/SmoothScroll";
import Cursor from "@/components/layout/Cursor";
import VisitTracker from "@/components/analytics/VisitTracker";
import SignatureIntro from "@/components/animations/SignatureIntro";

const title = "Muhammed Souban — Full Stack Developer & Product Engineer";
const description =
  "Explore the engineering work of Muhammed Souban. Building full-stack applications, AI-powered products, backend systems, and practical digital solutions.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000"),
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "Muhammed Souban" },
  twitter: { card: "summary", title, description },
};

export const viewport: Viewport = { themeColor: "#0B0B0B", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-accent focus:px-4 focus:py-2 focus:text-paper">Skip to content</a>
        <SignatureIntro />
        <SmoothScroll />
        <Cursor />
        <VisitTracker />
        {children}
      </body>
    </html>
  );
}
