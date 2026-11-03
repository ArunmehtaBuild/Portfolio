"use client";

import { useState } from "react";
import { technicalCertifications } from "@/data/certificates";
import { milestones } from "@/data/milestones";
import { CertificateModal, type ModalEvidence } from "../milestones/CertificateModal";
import { CredentialCard } from "../milestones/CredentialCard";
import { MilestoneCard } from "../milestones/MilestoneCard";
import { FadeUp } from "../motion/Reveal";
import { SectionHead } from "./SectionHead";

type TabFilter = "all" | "competitions" | "certifications";

export function Milestones() {
  const [filter, setFilter] = useState<TabFilter>("all");
  const [selectedEvidence, setSelectedEvidence] = useState<ModalEvidence | null>(null);

  const competitionCount = milestones.length;
  const certCount = technicalCertifications.length;

  const showCompetitions = filter === "all" || filter === "competitions";
  const showCertifications = filter === "all" || filter === "certifications";

  return (
    <section
      id="milestones"
      data-stop="milestones"
      aria-labelledby="milestones-title"
      className="mx-auto max-w-7xl px-5 pt-16 pb-24 sm:px-8 sm:pt-20 sm:pb-32"
    >
      {/* Section Head */}
      <SectionHead
        index="04"
        label="Track record"
        id="milestones-title"
        accent="My"
        title="Milestones"
        aside="Hackathon victories, national finalist selections, and verified technical credentials with direct evidence."
      />

      {/* Filter Tabs & Counter */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-full px-4 py-2 font-mono text-[0.75rem] font-semibold tracking-wider uppercase transition cursor-pointer ${
              filter === "all"
                ? "bg-accent text-bg shadow-sm"
                : "border border-line text-muted hover:border-accent/60 hover:text-fg"
            }`}
          >
            All Evidence ({competitionCount + certCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("competitions")}
            className={`rounded-full px-4 py-2 font-mono text-[0.75rem] font-semibold tracking-wider uppercase transition cursor-pointer ${
              filter === "competitions"
                ? "bg-accent text-bg shadow-sm"
                : "border border-line text-muted hover:border-accent/60 hover:text-fg"
            }`}
          >
            Hackathons & Wins ({competitionCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("certifications")}
            className={`rounded-full px-4 py-2 font-mono text-[0.75rem] font-semibold tracking-wider uppercase transition cursor-pointer ${
              filter === "certifications"
                ? "bg-accent text-bg shadow-sm"
                : "border border-line text-muted hover:border-accent/60 hover:text-fg"
            }`}
          >
            Certifications ({certCount})
          </button>
        </div>

        <p className="font-mono text-[0.72rem] text-muted">
          Click any photo to inspect high-resolution credential
        </p>
      </div>

      {/* Hackathons & Milestones Grid */}
      {showCompetitions && (
        <div className="mt-10">
          {filter === "all" && (
            <div className="mb-6 flex items-center justify-between">
              <h3 className="label text-[0.8rem] text-accent tracking-widest uppercase">
                Hackathons & Competition Victories
              </h3>
              <span className="font-mono text-[0.72rem] text-muted">8 achievements</span>
            </div>
          )}

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
            {milestones.map((m, i) => (
              <FadeUp key={m.id} delay={i * 0.04}>
                <MilestoneCard
                  milestone={m}
                  index={i}
                  onSelectEvidence={(ev) => setSelectedEvidence(ev)}
                />
              </FadeUp>
            ))}
          </div>
        </div>
      )}

      {/* Industry Accreditations Shelf */}
      {showCertifications && (
        <div className={showCompetitions ? "mt-16 pt-12 border-t border-line" : "mt-10"}>
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="label text-accent">Professional Accreditations</p>
              <h3 className="mt-2 font-serif text-[1.8rem] italic text-fg">
                Industry & University Certifications
              </h3>
            </div>
            <p className="max-w-md font-mono text-[0.76rem] text-muted sm:text-right">
              Validated expertise in cloud infrastructure, distributed databases, and IoT telemetry.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {technicalCertifications.map((cert, i) => (
              <FadeUp key={cert.id} delay={i * 0.05}>
                <CredentialCard
                  cert={cert}
                  onSelectEvidence={(ev) => setSelectedEvidence(ev)}
                />
              </FadeUp>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Lightbox Modal */}
      <CertificateModal
        item={selectedEvidence}
        onClose={() => setSelectedEvidence(null)}
      />
    </section>
  );
}
