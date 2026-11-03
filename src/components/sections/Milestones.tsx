"use client";

import { useMemo, useState } from "react";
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
  const [isMotionPaused, setIsMotionPaused] = useState(false);

  const competitionCount = milestones.length;
  const certCount = technicalCertifications.length;

  // Build the list of active items based on filter
  const activeItems = useMemo(() => {
    const list: (
      | { type: "milestone"; data: (typeof milestones)[0]; originalIndex: number }
      | { type: "credential"; data: (typeof technicalCertifications)[0]; originalIndex: number }
    )[] = [];

    if (filter === "all" || filter === "competitions") {
      milestones.forEach((m, idx) => list.push({ type: "milestone", data: m, originalIndex: idx }));
    }
    if (filter === "all" || filter === "certifications") {
      technicalCertifications.forEach((c, idx) => list.push({ type: "credential", data: c, originalIndex: idx }));
    }
    return list;
  }, [filter]);

  // Repeat items so the continuous marquee track is seamless
  const lap = useMemo(() => {
    if (activeItems.length === 0) return [];
    const minLength = 8;
    const factor = Math.max(1, Math.ceil(minLength / activeItems.length));
    return Array.from({ length: factor }, () => activeItems).flat();
  }, [activeItems]);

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

        {/* Motion Speed / Pause Controls */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsMotionPaused((prev) => !prev)}
            aria-label={isMotionPaused ? "Resume moving tiles" : "Pause moving tiles"}
            className="flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 font-mono text-[0.72rem] uppercase tracking-wider text-muted transition hover:border-accent hover:text-accent cursor-pointer"
          >
            <span className={`inline-block size-2 rounded-full ${isMotionPaused ? "bg-amber-400" : "bg-accent animate-pulse"}`} />
            <span>{isMotionPaused ? "Motion Paused ▶" : "Continuous Drift ⏸"}</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Helper Tip */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-full px-4 py-1.5 font-mono text-[0.72rem] font-semibold tracking-wider uppercase transition cursor-pointer ${
              filter === "all"
                ? "bg-accent text-bg shadow-sm"
                : "border border-line text-muted hover:border-accent/60 hover:text-fg"
            }`}
          >
            All Moving Tiles ({competitionCount + certCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("competitions")}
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
            onClick={() => setFilter("certifications")}
            className={`rounded-full px-4 py-1.5 font-mono text-[0.72rem] font-semibold tracking-wider uppercase transition cursor-pointer ${
              filter === "certifications"
                ? "bg-accent text-bg shadow-sm"
                : "border border-line text-muted hover:border-accent/60 hover:text-fg"
            }`}
          >
            Certifications ({certCount})
          </button>
        </div>

        <p className="font-mono text-[0.7rem] text-muted">
          Hover or tap any tile to freeze & inspect evidence
        </p>
      </div>

      {/* Continuously Moving Tiles Marquee Track */}
      <div className="milestones-drift-strip relative mt-8 -mx-5 overflow-hidden px-5 sm:-mx-8 sm:px-8">
        <div
          className={`milestones-drift-track gap-5 py-4 ${
            isMotionPaused || selectedEvidence ? "is-paused" : ""
          }`}
        >
          {/* First lap */}
          {lap.map((item, i) => (
            <div key={`lap1-${item.type}-${item.data.id}-${i}`} className="shrink-0">
              {item.type === "milestone" ? (
                <MilestoneCard
                  milestone={item.data}
                  index={item.originalIndex}
                  onSelectEvidence={(ev) => setSelectedEvidence(ev)}
                />
              ) : (
                <CredentialCard
                  cert={item.data}
                  onSelectEvidence={(ev) => setSelectedEvidence(ev)}
                />
              )}
            </div>
          ))}

          {/* Second lap (for seamless infinite -50% loop) */}
          {lap.map((item, i) => (
            <div
              key={`lap2-${item.type}-${item.data.id}-${i}`}
              aria-hidden="true"
              className="shrink-0"
            >
              {item.type === "milestone" ? (
                <MilestoneCard
                  milestone={item.data}
                  index={item.originalIndex}
                  onSelectEvidence={(ev) => setSelectedEvidence(ev)}
                />
              ) : (
                <CredentialCard
                  cert={item.data}
                  onSelectEvidence={(ev) => setSelectedEvidence(ev)}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Lightbox Modal with Multi-Photo Gallery Support */}
      <CertificateModal
        key={selectedEvidence ? `${selectedEvidence.file}-${selectedEvidence.initialIndex}` : "empty"}
        item={selectedEvidence}
        onClose={() => setSelectedEvidence(null)}
      />
    </section>
  );
}
