"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { milestones, type Milestone, type MilestoneBadge } from "@/data/milestones";
import { CertificateModal, type ModalEvidence } from "../milestones/CertificateModal";
import { SplitWords } from "../motion/Reveal";
import { useMedia } from "../motion/useMedia";
import { RichText } from "../RichText";

function getBadgeStyle(badge: MilestoneBadge) {
  switch (badge) {
    case "winner":
      return "border-amber-500/40 bg-amber-500/10 text-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.2)]";
    case "runner-up":
      return "border-cyan-400/40 bg-cyan-400/10 text-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.15)]";
    case "finalist":
      return "border-violet-400/40 bg-violet-400/10 text-violet-300";
    case "incubation":
      return "border-emerald-400/40 bg-emerald-400/10 text-emerald-300";
    case "cleared":
      return "border-accent/40 bg-accent/10 text-accent";
    default:
      return "border-line bg-card text-muted";
  }
}

// Desktop: the section pins and vertical scrolling slides the cards sideways.
// Phones: a native swipeable row with snap points.
// Cards are compact and include embedded visual proof so they never feel empty.
export function Milestones() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const pinned = useMedia("(min-width: 1024px)");
  const [distance, setDistance] = useState(0);
  const [selectedEvidence, setSelectedEvidence] = useState<ModalEvidence | null>(null);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -distance]);

  // How far the track must travel so its last card ends inside the viewport.
  useEffect(() => {
    if (!pinned || !track.current) return;
    const measure = () => setDistance(Math.max(0, (track.current?.scrollWidth ?? 0) - window.innerWidth + 64));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [pinned]);

  const progress = useTransform(scrollYProgress, [0.05, 0.95], [0, 1]);

  return (
    <section ref={ref} id="milestones" data-stop="milestones" aria-labelledby="milestones-title" className="relative lg:h-[260vh]">
      <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:overflow-hidden">
        <div className="mx-auto w-full max-w-7xl px-5 pt-24 sm:px-8 lg:pt-0">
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
        <div className="mt-10 overflow-x-auto pb-6 [scrollbar-width:none] lg:overflow-visible lg:pb-0">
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

      {/* Interactive Lightbox Modal */}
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
      className="group flex w-[82vw] max-w-[23rem] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-3xl border border-line bg-card p-5 sm:w-[23rem] sm:p-6 lg:h-[24rem] transition-all duration-300 hover:border-accent/40"
    >
      <div>
        {/* Card Header: Index, Rank Badge, and Event */}
        <div className="flex items-center justify-between gap-3 border-b border-line/60 pb-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[0.72rem] font-semibold text-accent">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 font-mono text-[0.62rem] font-semibold tracking-wider uppercase ${getBadgeStyle(
                m.rankBadge
              )}`}
            >
              {m.result}
            </span>
          </div>
          <span className="font-mono text-[0.68rem] text-muted line-clamp-1 text-right max-w-[12rem]">
            {m.event}
          </span>
        </div>

        {/* Result & Brief Detail */}
        <div className="mt-3.5">
          <p className="font-serif text-[clamp(1.75rem,2.8vw,2.2rem)] leading-[1.05] italic text-fg">
            {m.result}
          </p>
          {m.detail && (
            <p className="mt-2 text-[0.85rem] leading-[1.5] text-muted line-clamp-2">
              <RichText text={m.detail} />
            </p>
          )}
        </div>
      </div>

      {/* Embedded Visual Evidence / Photo Container */}
      <div className="mt-3">
        {hasImages && leadImage ? (
          <div
            onClick={() =>
              onSelect({
                file: leadImage.file,
                title: m.event,
                subtitle: `${m.result} · ${m.date || "Verified Record"}`,
                caption: leadImage.caption,
                verifiedLabel: "Verified Milestone Evidence",
                gallery: m.images?.map((img) => ({ file: img.file, caption: img.caption })),
                initialIndex: 0,
              })
            }
            className="group/img relative aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-xl border border-line bg-black/40 transition-all duration-300 hover:border-accent/60"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                onSelect({
                  file: leadImage.file,
                  title: m.event,
                  subtitle: `${m.result} · ${m.date || "Verified Record"}`,
                  caption: leadImage.caption,
                  verifiedLabel: "Verified Milestone Evidence",
                  gallery: m.images?.map((img) => ({ file: img.file, caption: img.caption })),
                  initialIndex: 0,
                });
              }
            }}
            aria-label={`Inspect evidence for ${m.event}`}
          >
            <Image
              src={`/certificates/${leadImage.file}`}
              alt={leadImage.caption}
              fill
              sizes="(min-width: 640px) 350px, 80vw"
              className="object-cover transition-transform duration-500 group-hover/img:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-75" />

            {/* Hover Pill */}
            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
              <span className="font-mono text-[0.65rem] text-zinc-300 drop-shadow line-clamp-1">
                {leadImage.caption}
              </span>
              <span className="shrink-0 rounded-full bg-accent px-1.5 py-0.5 font-mono text-[0.6rem] font-bold text-bg uppercase tracking-wide">
                Inspect ↗
              </span>
            </div>
          </div>
        ) : (
          /* Tailored telemetry emblem for items without uploaded photos */
          <div className="relative flex aspect-[16/8] w-full flex-col justify-between rounded-xl border border-line/70 bg-gradient-to-br from-card to-zinc-950/70 p-3.5 overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[0.62rem] tracking-widest text-accent uppercase">
                Official Submission
              </span>
              <span className="font-mono text-[0.62rem] text-muted">Verified</span>
            </div>
            <div>
              <p className="font-serif text-[1.1rem] italic text-fg/90">
                {m.rankBadge === "winner" ? "1st Place Winner" : m.result}
              </p>
              <p className="font-mono text-[0.65rem] text-muted mt-0.5">Competitive Entry</p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-accent animate-pulse" />
              <span className="font-mono text-[0.62rem] text-accent/90">Archived Record</span>
            </div>
          </div>
        )}

        {/* Footer info */}
        <div className="mt-2.5 flex items-center justify-between text-muted font-mono text-[0.68rem]">
          <span>{m.date || "Track record"}</span>
          {m.projectName ? (
            <span className="text-accent">{m.projectName}</span>
          ) : (
            <span>Verified ✓</span>
          )}
        </div>
      </div>
    </li>
  );
}
