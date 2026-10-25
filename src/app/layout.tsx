import type { Metadata, Viewport } from "next";
import { Archivo, Fraunces, IBM_Plex_Mono, Instrument_Serif, Special_Elite } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Cursor } from "@/components/motion/Cursor";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { siteUrl } from "@/lib/site";
import "./globals.css";

// Archivo: body and wide display caps (variable width axis).
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

// Instrument Serif: large statements and italic accents.
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

// IBM Plex Mono: bearings, labels and figures.
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

// Fraunces at its heaviest, display optical size: the hero name.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
  display: "swap",
});

// Special Elite: an inked, slightly uneven typewriter face for typed-out lines.
const typewriter = Special_Elite({
  variable: "--font-typewriter",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const description =
  "Arun Mehta is a GGSIPU Computer Science student building backend systems, ML-powered APIs, cybersecurity tools, and practical software products.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Arun Mehta | Engineering Portfolio · Backend & AI",
    template: "%s · Arun Mehta",
  },
  description,
  keywords: [
    "Arun Mehta",
    "Arun Mehta Portfolio",
    "Arun Mehta Developer",
    "Backend Engineer",
    "Applied AI Developer",
    "Systems Architecture",
    "ML Inference APIs",
    "Next.js",
    "TypeScript",
    "Python",
    "Nexera",
    "GGSIPU",
  ],
  authors: [{ name: "Arun Mehta", url: siteUrl }],
  creator: "Arun Mehta",
  publisher: "Arun Mehta",
  category: "technology",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "profile",
    title: "Arun Mehta | Engineering Portfolio · Backend & AI",
    description,
    url: "/",
    siteName: "Arun Mehta",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Arun Mehta | Engineering Portfolio · Backend & AI",
    description,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5e6cc" },
    { media: "(prefers-color-scheme: dark)", color: "#08121a" },
  ],
};

export default function RootLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <html lang="en" data-tone="ivory" className={`${archivo.variable} ${instrument.variable} ${plexMono.variable} ${fraunces.variable} ${typewriter.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* Without JS, reveal animations never run, so show everything in place. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important;filter:none!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-screen">
        <SmoothScroll>
          {children}
          {modal}
        </SmoothScroll>
        <Cursor />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
