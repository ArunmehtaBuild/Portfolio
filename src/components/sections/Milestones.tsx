"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { milestones, type Milestone } from "@/data/milestones";
import { CertificateModal, type ModalEvidence } from "../milestones/CertificateModal";
import { SplitWords } from "../motion/Reveal";
import { useMedia } from "../motion/useMedia";
import { RichText } from "../RichText";

// Desktop: the section pins and vertical scrolling slides the cards sideways.
// Phones: a native swipeable row with snap points.
// Sized proportionally so text and photos fill the card without empty space.
export function Milestones() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const pinned = useMedia("(min-width: 1024px)");
  const [distance, setDistance] = useState(0);
  const [selectedEvidence, setSelectedEvidence] = useState<ModalEvidence | null>(null);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const progress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  // Precisely measure the distance so the last milestone card stops exactly at the viewport container edge.
  useEffect(() => {
    if (!pinned || !track.current) return;

    const measure = () => {
      const el = track.current;
      if (!el) return;
      const lastCard = el.lastElementChild as HTMLElement;
      if (!lastCard) return;

      const lastCardRight = lastCard.offsetLeft + lastCard.offsetWidth;
      const viewportWidth = window.innerWidth;
      const containerMargin = Math.max(32, (viewportWidth - 1280) / 2 + 32);
      const targetRight = viewportWidth - containerMargin;

      const neededDistance = Math.max(0, lastCardRight - targetRight);
      setDistance(neededDistance);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pinned]);

  return (
    <section
      ref={ref}
      id="milestones"
      data-stop="milestones"
      aria-labelledby="milestones-title"
      style={{ height: pinned && distance > 0 ? `calc(100vh + ${distance}px)` : undefined }}
      className="relative"
    >
      <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:overflow-hidden">
        <div className="mx-auto w-full max-w-7xl px-5 pt-28 sm:px-8 lg:pt-0">
          <p className="label flex items-center gap-3">
            <span className="text-accent">04</span>
            <span className="inline-block h-px w-10 bg-accent" />
            Track record
          </p>
          <div className="mt-6 flex items-end justify-between gap-6">
            <h2 id="milestones-title" className="flex flex-wrap items-baseline gap-x-4 leading-[0.95]">
              <span className="font-serif text-[clamp(2.8rem,6.4vw,5.4rem)] text-accent italic">
                <SplitWords text="My" />
              </span>
              <span className="wide text-[clamp(2.3rem,5.6vw,4.6rem)]">
                <SplitWords text="Milestones" delay={0.1} />
              </span>
            </h2>
            <div className="mb-3 hidden w-48 lg:block" aria-hidden="true">
              <div className="h-[2px] w-full bg-line">
                <motion.div style={{ scaleX: progress }} className="h-full origin-left bg-accent" />
              </div>
              <p className="label mt-2 text-right">Scroll →</p>
            </div>
          </div>
        </div>

        {/* Horizontal sliding track */}
        <div className="mt-12 overflow-x-auto pb-6 [scrollbar-width:none] lg:overflow-visible lg:pb-0">
          <motion.ol
            ref={track}
            style={pinned ? { x } : undefined}
            className="flex w-max snap-x snap-mandatory gap-5 px-5 sm:px-8 lg:snap-none lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]"
          >
            {milestones.map((m, i) => (
              <MilestoneItem
                key={m.id || m.event}
                milestone={m}
                index={i}
                onSelect={(ev) => setSelectedEvidence(ev)}
              />
            ))}
          </motion.ol>
        </div>
      </div>

      {/* Lightbox Modal */}
      <CertificateModal
        key={selectedEvidence ? selectedEvidence.file : "empty"}
        item={selectedEvidence}
        onClose={() => setSelectedEvidence(null)}
      />
    </section>
  );
}

function MilestoneItem({
  milestone: m,
  index: i,
  onSelect,
}: {
  milestone: Milestone;
  index: number;
  onSelect: (ev: ModalEvidence) => void;
}) {
  const hasImages = m.images && m.images.length > 0;
  const leadImage = hasImages ? m.images![0] : null;

  return (
    <li
      className="flex w-[72vw] max-w-[18.5rem] shrink-0 snap-start flex-col justify-between gap-4 rounded-2xl border border-line bg-card p-4 sm:w-[18.5rem] sm:p-5 transition-all duration-300 hover:border-accent/40"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <span className="font-mono text-[0.68rem] text-accent">{String(i + 1).padStart(2, "0")}</span>
          <span className="label text-right text-[0.68rem] line-clamp-1">{m.event}</span>
        </div>
        <div className="mt-3">
          <p className="font-serif text-[clamp(1.6rem,2.4vw,2.1rem)] leading-[1] italic text-fg">{m.result}</p>
          {m.detail && (
            <p className="mt-2 text-[0.84rem] leading-[1.5] text-muted line-clamp-3">
              <RichText text={m.detail} />
            </p>
          )}
        </div>
      </div>

      {/* Real photo if available */}
      {hasImages && leadImage && (
        <button
          type="button"
          onClick={() =>
            onSelect({
              file: leadImage.file,
              title: m.event,
              subtitle: m.result,
              caption: leadImage.caption,
              gallery: m.images?.map((img) => ({ file: img.file, caption: img.caption })),
              initialIndex: 0,
            })
          }
          className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-xl border border-line bg-card transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          aria-label={`View photo for ${m.event}`}
        >
          <Image
            src={`/certificates/${leadImage.file}`}
            alt={leadImage.caption || m.event}
            fill
            sizes="(min-width: 640px) 18.5rem, 72vw"
            className="object-cover"
          />
        </button>
      )}
    </li>
  );
}
