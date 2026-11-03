"use client";

import Image from "next/image";
import { useLenis } from "lenis/react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect } from "react";

export interface ModalEvidence {
  file: string;
  title: string;
  subtitle?: string;
  caption?: string;
  verifiedLabel?: string;
}

interface Props {
  item: ModalEvidence | null;
  onClose: () => void;
}

export function CertificateModal({ item, onClose }: Props) {
  const lenis = useLenis();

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

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <AnimatePresence>
      {item && (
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
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Modal Content Box */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 12 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-2xl"
          >
            {/* Header bar */}
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-2 rounded-full bg-accent animate-pulse" />
                <span className="font-mono text-[0.72rem] tracking-wider uppercase text-muted">
                  {item.verifiedLabel || "Verified Evidence"}
                </span>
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
            <div className="relative flex min-h-[300px] flex-1 items-center justify-center overflow-hidden bg-black/40 p-4 sm:p-8">
              <div className="relative max-h-[62vh] w-full flex items-center justify-center">
                <Image
                  src={`/certificates/${item.file}`}
                  alt={item.caption || item.title}
                  width={1400}
                  height={1000}
                  className="max-h-[60vh] w-auto max-w-full rounded-xl object-contain shadow-lg ring-1 ring-white/10"
                  priority
                />
              </div>
            </div>

            {/* Footer with Title and Details */}
            <div className="flex flex-col gap-3 border-t border-line bg-card/95 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h4 className="font-sans text-[1.1rem] font-bold text-fg sm:text-[1.25rem]">{item.title}</h4>
                {item.subtitle && <p className="mt-0.5 font-mono text-[0.76rem] text-muted">{item.subtitle}</p>}
                {item.caption && <p className="mt-1 text-[0.88rem] text-muted">{item.caption}</p>}
              </div>

              <div className="flex items-center gap-3 shrink-0 pt-2 sm:pt-0">
                <a
                  href={`/certificates/${item.file}`}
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
