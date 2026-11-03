"use client";

import Image from "next/image";
import type { ProfessionalCertification } from "@/data/certificates";
import type { ModalEvidence } from "./CertificateModal";

interface Props {
  cert: ProfessionalCertification;
  onSelectEvidence: (evidence: ModalEvidence) => void;
}

export function CredentialCard({ cert, onSelectEvidence }: Props) {
  return (
    <div
      onClick={() =>
        onSelectEvidence({
          file: cert.image,
          title: cert.title,
          subtitle: `${cert.issuer} · ${cert.date}`,
          caption: "Official Certification of Completion / Professional Credential",
          verifiedLabel: "Verified Professional Credential",
        })
      }
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-card/80 p-5 sm:p-6 transition-all duration-300 hover:border-accent/50 hover:bg-card hover:shadow-lg cursor-pointer"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          onSelectEvidence({
            file: cert.image,
            title: cert.title,
            subtitle: `${cert.issuer} · ${cert.date}`,
            caption: "Official Certification of Completion / Professional Credential",
            verifiedLabel: "Verified Professional Credential",
          });
        }
      }}
      aria-label={`View certificate for ${cert.title}`}
    >
      <div>
        {/* Top: Issuer and Date */}
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[0.7rem] font-semibold text-accent tracking-wider uppercase">
            {cert.issuer}
          </span>
          <span className="font-mono text-[0.7rem] text-muted">{cert.date}</span>
        </div>

        {/* Title */}
        <h4 className="mt-3 text-[1.05rem] font-bold leading-snug text-fg group-hover:text-accent transition-colors">
          {cert.title}
        </h4>

        {/* Certificate Preview Thumbnail */}
        <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-line bg-black/40">
          <Image
            src={`/certificates/${cert.image}`}
            alt={cert.title}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 90vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-75" />

          <div className="absolute bottom-2.5 right-2.5">
            <span className="rounded-full bg-accent/90 px-2 py-0.5 font-mono text-[0.62rem] font-bold text-bg uppercase tracking-wide">
              Inspect ↗
            </span>
          </div>
        </div>
      </div>

      {/* Skills Footer */}
      <div className="mt-4 pt-3 border-t border-line/60">
        <div className="flex flex-wrap gap-1.5">
          {cert.skills.map((s) => (
            <span
              key={s}
              className="rounded-md border border-line bg-zinc-900/60 px-2 py-0.5 font-mono text-[0.68rem] text-muted"
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
