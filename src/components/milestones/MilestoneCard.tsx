"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Milestone, MilestoneBadge } from "@/data/milestones";
import { RichText } from "../RichText";
import type { ModalEvidence } from "./CertificateModal";

interface Props {
  milestone: Milestone;
  index: number;
  onSelectEvidence: (evidence: ModalEvidence) => void;
}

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

export function MilestoneCard({ milestone: m, index, onSelectEvidence }: Props) {
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const hasImages = m.images && m.images.length > 0;
  const currentImg = hasImages ? m.images![activeImgIndex] : null;

  return (
    <article className="group relative flex w-[285px] sm:w-[315px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-line bg-card/90 transition-all duration-300 hover:border-accent/50 hover:bg-card hover:shadow-xl">
      {/* Top Header */}
      <div className="p-4 sm:p-5 pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[0.68rem] font-semibold text-accent">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 font-mono text-[0.62rem] font-semibold tracking-wider uppercase ${getBadgeStyle(
                m.rankBadge
              )}`}
            >
              {m.result}
            </span>
          </div>
          {m.date && <span className="font-mono text-[0.68rem] text-muted">{m.date}</span>}
        </div>

        <h3
          title={m.event}
          className="mt-2.5 text-[0.98rem] sm:text-[1.05rem] font-bold tracking-tight text-fg line-clamp-1 group-hover:text-accent transition-colors"
        >
          {m.event}
        </h3>
      </div>

      {/* Visual Stage / Evidence */}
      <div className="px-4 sm:px-5">
        {hasImages && currentImg ? (
          <div className="space-y-2">
            {/* Main Image Container */}
            <div
              onClick={() =>
                onSelectEvidence({
                  file: currentImg.file,
                  title: m.event,
                  subtitle: `${m.result} · ${m.date || "Verified Record"}`,
                  caption: currentImg.caption,
                  verifiedLabel: "Verified Hackathon Evidence",
                })
              }
              className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-xl border border-line bg-black/40 transition-all duration-300 hover:border-accent/60"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  onSelectEvidence({
                    file: currentImg.file,
                    title: m.event,
                    subtitle: `${m.result} · ${m.date || "Verified Record"}`,
                    caption: currentImg.caption,
                    verifiedLabel: "Verified Hackathon Evidence",
                  });
                }
              }}
              aria-label={`Inspect evidence for ${m.event}`}
            >
              <Image
                src={`/certificates/${currentImg.file}`}
                alt={currentImg.caption}
                fill
                sizes="(min-width: 640px) 320px, 280px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-75" />

              {/* Hover Badge */}
              <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                <span className="font-mono text-[0.65rem] text-zinc-300 drop-shadow line-clamp-1">
                  {currentImg.caption}
                </span>
                <span className="shrink-0 rounded-full bg-accent px-1.5 py-0.5 font-mono text-[0.6rem] font-bold text-bg uppercase tracking-wide">
                  View ↗
                </span>
              </div>
            </div>

            {/* Thumbnail switcher if multiple images */}
            {m.images!.length > 1 && (
              <div className="flex items-center gap-1.5 pt-0.5">
                <span className="font-mono text-[0.62rem] text-muted">Photos:</span>
                {m.images!.map((img, i) => (
                  <button
                    key={img.file}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImgIndex(i);
                    }}
                    className={`rounded border px-1.5 py-0.5 font-mono text-[0.62rem] transition cursor-pointer ${
                      activeImgIndex === i
                        ? "border-accent bg-accent/20 text-accent font-semibold"
                        : "border-line text-muted hover:border-zinc-500 hover:text-fg"
                    }`}
                  >
                    {img.kind || `0${i + 1}`}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Tailored Monogram/Telemetry Emblem for items without uploaded photos */
          <div className="relative flex aspect-[16/8] w-full flex-col justify-between rounded-xl border border-line/70 bg-gradient-to-br from-card to-zinc-950/70 p-3.5 overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[0.62rem] tracking-widest text-accent uppercase">
                Official Submission
              </span>
              <span className="font-mono text-[0.62rem] text-muted">Verified</span>
            </div>
            <div>
              <p className="font-serif text-[1.15rem] italic text-fg/90">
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
      </div>

      {/* Description & Footer */}
      <div className="p-4 sm:p-5 pt-3">
        {m.detail && (
          <p className="text-[0.82rem] leading-[1.5] text-muted line-clamp-2">
            <RichText text={m.detail} />
          </p>
        )}

        {/* Project Link if associated */}
        {m.projectSlug && m.projectName ? (
          <div className="mt-3 pt-2.5 border-t border-line/60 flex items-center justify-between">
            <span className="font-mono text-[0.65rem] text-muted">Project</span>
            <Link
              href={`#projects`}
              className="group/link inline-flex items-center gap-1 font-mono text-[0.7rem] font-semibold text-accent hover:underline"
            >
              <span>{m.projectName}</span>
              <span className="transition-transform group-hover/link:translate-x-0.5">→</span>
            </Link>
          </div>
        ) : (
          <div className="mt-3 pt-2.5 border-t border-line/60 flex items-center justify-between">
            <span className="font-mono text-[0.65rem] text-muted">Verification</span>
            <span className="font-mono text-[0.68rem] text-accent/80">Confirmed ✓</span>
          </div>
        )}
      </div>
    </article>
  );
}
