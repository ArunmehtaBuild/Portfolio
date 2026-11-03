"use client";

import Image from "next/image";
import { useLenis } from "lenis/react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";

export interface ModalEvidenceItem {
  file: string;
  caption?: string;
}

export interface ModalEvidence {
  file: string;
  title: string;
  subtitle?: string;
  caption?: string;
  verifiedLabel?: string;
  gallery?: ModalEvidenceItem[];
  initialIndex?: number;
}

interface Props {
  item: ModalEvidence | null;
  onClose: () => void;
}

export function CertificateModal({ item, onClose }: Props) {
  const lenis = useLenis();
  const [photoIndex, setPhotoIndex] = useState(0);

  // Sync photoIndex when item changes
  useEffect(() => {
    if (item) {
      setPhotoIndex(item.initialIndex ?? 0);
    }
  }, [item]);

  const lockScroll = useCallback(() => {
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
  }, [lenis]);

  const unlockScroll = useCallback(() => {
    document.documentElement.style.overflow = "";
    lenis?.start();
  }, [lenis]);

  useEffect(() => {
    if (item) {
      lockScroll();
    } else {
      unlockScroll();
    }
    return () => unlockScroll();
  }, [item, lockScroll, unlockScroll]);

  const hasGallery = item?.gallery && item.gallery.length > 1;
  const currentList = item?.gallery && item.gallery.length > 0 ? item.gallery : item ? [{ file: item.file, caption: item.caption }] : [];
  const currentPhoto = currentList[photoIndex] || currentList[0];

  const prevPhoto = useCallback(() => {
    if (!currentList.length) return;
    setPhotoIndex((idx) => (idx > 0 ? idx - 1 : currentList.length - 1));
  }, [currentList.length]);

  const nextPhoto = useCallback(() => {
    if (!currentList.length) return;
    setPhotoIndex((idx) => (idx < currentList.length - 1 ? idx + 1 : 0));
  }, [currentList.length]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prevPhoto();
      if (e.key === "ArrowRight") nextPhoto();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, prevPhoto, nextPhoto]);

  return (
    <AnimatePresence>
      {item && currentPhoto && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/85 backdrop-blur-md"
          />

          {/* Modal Content Box */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 12 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-2xl"
          >
            {/* Header bar */}
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-2 rounded-full bg-accent animate-pulse" />
                <span className="font-mono text-[0.72rem] tracking-wider uppercase text-muted">
                  {item.verifiedLabel || "Verified Evidence"}
                </span>
                {hasGallery && (
                  <span className="rounded-full border border-line bg-zinc-900 px-2.5 py-0.5 font-mono text-[0.68rem] text-accent">
                    Photo {photoIndex + 1} of {currentList.length}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="flex size-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 1l12 12M13 1L1 13" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Image Stage */}
            <div className="relative flex min-h-[320px] flex-1 items-center justify-center overflow-hidden bg-black/50 p-4 sm:p-8">
              <div className="relative max-h-[62vh] w-full flex items-center justify-center">
                <Image
                  key={currentPhoto.file}
                  src={`/certificates/${currentPhoto.file}`}
                  alt={currentPhoto.caption || item.title}
                  width={1400}
                  height={1000}
                  className="max-h-[60vh] w-auto max-w-full rounded-xl object-contain shadow-2xl ring-1 ring-white/10"
                  priority
                />
              </div>

              {/* Previous / Next Arrows for Multi-Photo Events */}
              {hasGallery && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      prevPhoto();
                    }}
                    aria-label="Previous photo"
                    className="absolute left-4 top-1/2 -translate-y-1/2 flex size-10 items-center justify-center rounded-full border border-line bg-black/60 text-fg backdrop-blur-md transition hover:scale-110 hover:border-accent hover:text-accent cursor-pointer"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M10 13L5 8L10 3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      nextPhoto();
                    }}
                    aria-label="Next photo"
                    className="absolute right-4 top-1/2 -translate-y-1/2 flex size-10 items-center justify-center rounded-full border border-line bg-black/60 text-fg backdrop-blur-md transition hover:scale-110 hover:border-accent hover:text-accent cursor-pointer"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M6 3L11 8L6 13" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </>
              )}
            </div>

            {/* Footer with Title and Details */}
            <div className="flex flex-col gap-3 border-t border-line bg-card/95 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h4 className="font-sans text-[1.1rem] font-bold text-fg sm:text-[1.25rem]">{item.title}</h4>
                {item.subtitle && <p className="mt-0.5 font-mono text-[0.76rem] text-muted">{item.subtitle}</p>}
                {(currentPhoto.caption || item.caption) && (
                  <p className="mt-1 text-[0.88rem] text-muted">
                    {currentPhoto.caption || item.caption}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0 pt-2 sm:pt-0">
                <a
                  href={`/certificates/${currentPhoto.file}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 font-mono text-[0.75rem] uppercase tracking-wider text-accent transition hover:border-accent hover:bg-accent/10"
                >
                  Raw File ↗
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full bg-accent px-5 py-2 font-mono text-[0.75rem] font-semibold uppercase tracking-wider text-bg transition hover:brightness-110 cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
