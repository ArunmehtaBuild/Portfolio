"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { technicalCertifications } from "@/data/certificates";
import { milestones } from "@/data/milestones";
import { CertificateModal, type ModalEvidence } from "../milestones/CertificateModal";
import { CredentialCard } from "../milestones/CredentialCard";
import { MilestoneCard } from "../milestones/MilestoneCard";
import { SplitWords } from "../motion/Reveal";

type TabFilter = "all" | "competitions" | "certifications";

export function Milestones() {
  const [filter, setFilter] = useState<TabFilter>("all");
  const [selectedEvidence, setSelectedEvidence] = useState<ModalEvidence | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const carouselRef = useRef<HTMLDivElement>(null);

  const competitionCount = milestones.length;
  const certCount = technicalCertifications.length;

  // Check scroll bounds and update progress bar
  const updateScrollState = useCallback(() => {
    const el = carouselRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);

    const maxScroll = scrollWidth - clientWidth;
    setProgress(maxScroll > 0 ? scrollLeft / maxScroll : 0);
  }, []);

  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState, filter]);

  // Gentle auto-slide when idle (pauses on hover, touch, or active modal)
  useEffect(() => {
    if (isPaused || selectedEvidence) return;

    const interval = setInterval(() => {
      const el = carouselRef.current;
      if (!el) return;

      const { scrollLeft, scrollWidth, clientWidth } = el;
      if (scrollLeft >= scrollWidth - clientWidth - 5) {
        // Smoothly loop back to start when reaching the end
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: 325, behavior: "smooth" });
      }
    }, 4500);

    return () => clearInterval(interval);
  }, [isPaused, selectedEvidence]);

  const scroll = (direction: "left" | "right") => {
    const el = carouselRef.current;
    if (!el) return;
    const cardStep = 325; // Compact card width + gap
    el.scrollBy({ left: direction === "left" ? -cardStep : cardStep, behavior: "smooth" });
  };

  return (
    <section
      id="milestones"
      data-stop="milestones"
      aria-labelledby="milestones-title"
      className="mx-auto max-w-7xl px-5 pt-16 pb-24 sm:px-8 sm:pt-20 sm:pb-32"
    >
      {/* Section Head */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between border-b border-line pb-8">
        <div>
          <p className="label flex items-center gap-3">
            <span className="text-accent">04</span>
            <span className="inline-block h-px w-10 bg-accent" />
            Track record
          </p>
          <h2 id="milestones-title" className="mt-5 flex flex-wrap items-baseline gap-x-4 leading-[0.95]">
            <span className="font-serif text-[clamp(2.8rem,6.4vw,5.4rem)] text-accent italic">
              <SplitWords text="My" />
            </span>
            <span className="wide text-[clamp(2.3rem,5.6vw,4.6rem)] font-black">
              <SplitWords text="Milestones" delay={0.1} />
            </span>
          </h2>
        </div>

        {/* Carousel Arrow Controls & Indicators */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:block text-right">
            <p className="font-mono text-[0.7rem] uppercase tracking-wider text-muted">
              Slide Track · {filter === "all" ? competitionCount + certCount : filter === "competitions" ? competitionCount : certCount} items
            </p>
            <div className="mt-2 h-[2px] w-36 bg-line overflow-hidden rounded-full">
              <div
                style={{ width: `${Math.max(12, progress * 100)}%` }}
                className="h-full bg-accent transition-all duration-300"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              aria-label="Previous milestone"
              className={`flex size-10 items-center justify-center rounded-full border transition cursor-pointer ${
                canScrollLeft
                  ? "border-line bg-card text-fg hover:border-accent hover:text-accent hover:scale-105"
                  : "border-line/40 text-muted/40 cursor-not-allowed"
              }`}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10 13L5 8L10 3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              aria-label="Next milestone"
              className={`flex size-10 items-center justify-center rounded-full border transition cursor-pointer ${
                canScrollRight
                  ? "border-line bg-card text-fg hover:border-accent hover:text-accent hover:scale-105"
                  : "border-line/40 text-muted/40 cursor-not-allowed"
              }`}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 3L11 8L6 13" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Subtitle */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              carouselRef.current?.scrollTo({ left: 0, behavior: "smooth" });
            }}
            className={`rounded-full px-4 py-1.5 font-mono text-[0.72rem] font-semibold tracking-wider uppercase transition cursor-pointer ${
              filter === "all"
                ? "bg-accent text-bg shadow-sm"
                : "border border-line text-muted hover:border-accent/60 hover:text-fg"
            }`}
          >
            All Evidence ({competitionCount + certCount})
          </button>
          <button
            type="button"
            onClick={() => {
              setFilter("competitions");
              carouselRef.current?.scrollTo({ left: 0, behavior: "smooth" });
            }}
            className={`rounded-full px-4 py-1.5 font-mono text-[0.72rem] font-semibold tracking-wider uppercase transition cursor-pointer ${
              filter === "competitions"
                ? "bg-accent text-bg shadow-sm"
                : "border border-line text-muted hover:border-accent/60 hover:text-fg"
            }`}
          >
            Hackathons ({competitionCount})
          </button>
          <button
            type="button"
            onClick={() => {
              setFilter("certifications");
              carouselRef.current?.scrollTo({ left: 0, behavior: "smooth" });
            }}
            className={`rounded-full px-4 py-1.5 font-mono text-[0.72rem] font-semibold tracking-wider uppercase transition cursor-pointer ${
              filter === "certifications"
                ? "bg-accent text-bg shadow-sm"
                : "border border-line text-muted hover:border-accent/60 hover:text-fg"
            }`}
          >
            Certifications ({certCount})
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-block size-1.5 rounded-full bg-accent animate-pulse" />
          <p className="font-mono text-[0.7rem] text-muted">
            Drag or swipe horizontally · Auto-slides when idle
          </p>
        </div>
      </div>

      {/* Moving Tiles Horizontal Carousel Track */}
      <div
        className="relative mt-8 -mx-5 px-5 sm:-mx-8 sm:px-8 group/track"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        {/* Soft edge gradient fades */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-8 sm:w-12 bg-gradient-to-r from-bg to-transparent transition-opacity duration-300 ${
            canScrollLeft ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-8 sm:w-12 bg-gradient-to-l from-bg to-transparent transition-opacity duration-300 ${
            canScrollRight ? "opacity-100" : "opacity-0"
          }`}
        />

        <div
          ref={carouselRef}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              scroll("left");
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              scroll("right");
            }
          }}
          aria-label="Milestones and certifications carousel"
          className="flex gap-4 sm:gap-5 overflow-x-auto pb-6 pt-2 scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory focus:outline-none"
        >
          {/* Hackathon Milestones */}
          {(filter === "all" || filter === "competitions") &&
            milestones.map((m, i) => (
              <div key={m.id} className="snap-start shrink-0">
                <MilestoneCard
                  milestone={m}
                  index={i}
                  onSelectEvidence={(ev) => setSelectedEvidence(ev)}
                />
              </div>
            ))}

          {/* Technical Certifications */}
          {(filter === "all" || filter === "certifications") &&
            technicalCertifications.map((cert) => (
              <div key={cert.id} className="snap-start shrink-0">
                <CredentialCard
                  cert={cert}
                  onSelectEvidence={(ev) => setSelectedEvidence(ev)}
                />
              </div>
            ))}
        </div>
      </div>

      {/* Interactive Lightbox Modal */}
      <CertificateModal
        item={selectedEvidence}
        onClose={() => setSelectedEvidence(null)}
      />
    </section>
  );
}
