"use client";

import Image from "next/image";
import { useState } from "react";
import { certificates, type Certificate } from "@/data/certificates";
import { CertificateModal, type ModalEvidence } from "../milestones/CertificateModal";

// A strip of certificate photos that keeps drifting sideways on its own.
// Clicking any photo opens the interactive lightbox modal with title, note, and verified metadata.
export function Certificates() {
  const [selectedEvidence, setSelectedEvidence] = useState<ModalEvidence | null>(null);

  const shown = certificates.filter((c) => c.image);
  if (shown.length === 0) return null;

  // Repeat short lists so one lap is wider than the screen, then render the lap twice so
  // the loop is seamless (the second copy is hidden from assistive tech).
  const lap = Array.from({ length: Math.max(1, Math.ceil(6 / shown.length)) }, () => shown).flat();

  return (
    <section aria-labelledby="certificates-title" className="py-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex items-baseline justify-between border-t border-line pt-10">
          <h2 id="certificates-title" className="font-serif text-[1.9rem] leading-none italic">
            Gallery
          </h2>
          <p className="font-mono text-[0.72rem] text-muted">
            Click any photo to inspect credential & details
          </p>
        </div>
      </div>

      <div className="cert-strip mt-8 overflow-hidden">
        <ul className={`cert-track flex w-max gap-5 px-5 sm:px-8 ${selectedEvidence ? "[animation-play-state:paused]" : ""}`}>
          {lap.map((c, i) => (
            <CertificatePhoto
              key={`a-${i}`}
              certificate={c}
              copy={i >= shown.length}
              onSelect={(ev) => setSelectedEvidence(ev)}
            />
          ))}
          {lap.map((c, i) => (
            <CertificatePhoto
              key={`b-${i}`}
              certificate={c}
              copy
              onSelect={(ev) => setSelectedEvidence(ev)}
            />
          ))}
        </ul>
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

function CertificatePhoto({
  certificate: c,
  copy,
  onSelect,
}: {
  certificate: Certificate;
  copy: boolean;
  onSelect: (ev: ModalEvidence) => void;
}) {
  return (
    // Every card is the same height; its width follows the photo, so nothing is cropped.
    <li
      aria-hidden={copy || undefined}
      style={{ aspectRatio: `${c.width ?? 4} / ${c.height ?? 3}` }}
      className="h-[10.2rem] shrink-0 sm:h-[12.75rem]"
    >
      <button
        type="button"
        onClick={() => {
          if (!copy) {
            onSelect({
              file: c.image!,
              title: c.title,
              subtitle: c.note,
              caption: `Verified proof · ${typeof c.source === "object" && c.source?.source ? c.source.source : "Held by Arun Mehta"}`,
              verifiedLabel: "Verified Credential Evidence",
            });
          }
        }}
        tabIndex={copy ? -1 : undefined}
        aria-label={`View full certificate: ${c.title} - ${c.note}`}
        data-cursor="View"
        className="group relative block size-full cursor-pointer overflow-hidden rounded-2xl border border-line bg-card transition-all duration-300 hover:-translate-y-1 hover:border-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Image
          src={`/certificates/${c.image}`}
          alt={`${c.title}: ${c.note}`}
          fill
          sizes="(min-width: 640px) 19rem, 14rem"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="font-mono text-[0.68rem] text-zinc-200 line-clamp-1 drop-shadow">
            {c.title}
          </span>
          <span className="shrink-0 rounded-full bg-accent px-1.5 py-0.5 font-mono text-[0.6rem] font-bold text-bg uppercase">
            Inspect ↗
          </span>
        </div>
      </button>
    </li>
  );
}
