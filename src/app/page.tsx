import { ActiveStopProvider } from "@/components/atlas/ActiveStop";
import { AtlasStrip } from "@/components/atlas/AtlasStrip";
import { SiteHeader } from "@/components/atlas/SiteHeader";
import { Hero } from "@/components/hero/Hero";
import { Backdrop } from "@/components/scene/Backdrop";
import { About } from "@/components/sections/About";
import { Certificates } from "@/components/sections/Certificates";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Milestones } from "@/components/sections/Milestones";
import { OffTheBoard } from "@/components/sections/OffTheBoard";
import { Projects } from "@/components/sections/Projects";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { stops } from "@/data/atlas";
import { profile } from "@/data/profile";
import { siteUrl } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Arun Mehta · Engineering Portfolio",
      description: "Backend services, ML inference APIs, and systems engineering by Arun Mehta.",
      inLanguage: "en-US",
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: profile.name,
      url: siteUrl,
      email: `mailto:${profile.email}`,
      jobTitle: "Director & COO",
      description: "Computer Science student at GGSIPU building backend services, ML inference APIs, and systems.",
      worksFor: { "@type": "Organization", name: "Nexera", url: "https://nexeraofficial.in/" },
      alumniOf: { "@type": "CollegeOrUniversity", name: "Guru Gobind Singh Indraprastha University" },
      address: { "@type": "PostalAddress", addressLocality: "New Delhi", addressCountry: "IN" },
      sameAs: profile.links.map((l) => l.href),
      knowsAbout: [
        "Backend Engineering",
        "Systems Architecture",
        "Machine Learning Systems",
        "API Design",
        "TypeScript",
        "Python",
        "Next.js",
      ],
    },
  ],
};

// Overview first, depth on demand: each project opens in its own panel.
export default function Home() {
  return (
    <ActiveStopProvider stops={stops}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-accent focus:px-5 focus:py-2.5 focus:text-bg focus:ring-2 focus:ring-fg focus:outline-none font-mono text-[0.75rem] uppercase tracking-wider font-semibold shadow-lg"
      >
        Skip to content
      </a>
      <SiteHeader />
      <AtlasStrip />
      <Backdrop stops={stops} />

      <main id="main-content" className="relative z-10 overflow-x-clip">
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Milestones />
        <Certificates />
        <OffTheBoard />
        <Contact />
      </main>

      <SiteFooter />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </ActiveStopProvider>
  );
}
