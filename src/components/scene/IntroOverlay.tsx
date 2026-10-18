"use client";

import { useEffect, useSyncExternalStore } from "react";
import { introStore, useIntroStore, type IntroPiece } from "./introStore";

const PIECES: { id: IntroPiece; symbol: string; label: string }[] = [
  { id: "pawn", symbol: "♟", label: "Pawn" },
  { id: "knight", symbol: "♞", label: "Knight" },
  { id: "bishop", symbol: "♝", label: "Bishop" },
  { id: "king", symbol: "♚", label: "King" },
];

const noSubscribe = () => () => {};

export function IntroOverlay() {
  const { isActive, isCompleted, piece, moveNotation, phaseName, progress, canSkip } = useIntroStore();
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);

  useEffect(() => {
    // Listen for Escape or Space to skip
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " ") {
        if (introStore.getState().isActive) {
          e.preventDefault();
          introStore.skipIntro();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Lock scroll while intro is active, and initiate page reveal during landing phase
  useEffect(() => {
    if (!mounted) return;
    if (isActive && progress < 0.86) {
      document.documentElement.dataset.intro = "true";
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.dataset.intro = "false";
      if (!isActive || progress >= 0.98) {
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
      }
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [isActive, progress, mounted]);

  if (!mounted || isCompleted) return null;

  // The letterbox bars pull away when the king begins sliding/zooming into hero position (around 82% progress)
  const isOpening = progress >= 0.82;

  const currentPieceIndex = PIECES.findIndex((p) => p.id === piece);

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 pointer-events-none transition-opacity duration-700 ${
        isActive ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Top Cinematic Letterbox Bar */}
      <div
        className={`fixed inset-x-0 top-0 h-14 sm:h-16 bg-[#05080b]/92 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 flex items-center justify-between transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpening ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        {/* Left: Sequence kicker */}
        <div className="flex items-center gap-2 font-mono text-[0.68rem] tracking-[0.14em] text-white/70 uppercase">
          <span className="size-1.5 rounded-full bg-[#f3d35c] animate-pulse" />
          <span className="hidden sm:inline text-white/40">Sequence ·</span>
          <span className="text-[#f3d35c] font-medium">Opening Move</span>
        </div>

        {/* Center: Piece Transformation Indicator */}
        <div className="flex items-center gap-1 sm:gap-2.5">
          {PIECES.map((item, idx) => {
            const isCurrent = item.id === piece;
            const isPassed = idx < currentPieceIndex;

            return (
              <div key={item.id} className="flex items-center gap-1 sm:gap-2.5">
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.66rem] font-mono tracking-[0.08em] uppercase transition-all duration-300 ${
                    isCurrent
                      ? "bg-[#e0a53e]/20 text-[#fff1b8] border border-[#e0a53e]/60 shadow-[0_0_12px_rgba(224,165,62,0.35)] scale-105"
                      : isPassed
                      ? "bg-white/5 text-white/40 border border-white/5"
                      : "text-white/20"
                  }`}
                >
                  <span className="text-[0.8rem] leading-none">{item.symbol}</span>
                  <span className="hidden md:inline font-medium">{item.label}</span>
                </div>
                {idx < PIECES.length - 1 && (
                  <span className={`text-[0.6rem] ${isPassed ? "text-[#e0a53e]/60" : "text-white/15"}`}>→</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Right: Skip Button */}
        {canSkip && (
          <button
            type="button"
            onClick={() => introStore.skipIntro()}
            className="pointer-events-auto group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 font-mono text-[0.68rem] tracking-[0.1em] text-white/80 uppercase backdrop-blur-sm transition-all hover:border-[#f3d35c] hover:bg-[#f3d35c]/10 hover:text-white active:scale-95 cursor-pointer"
          >
            <span>Skip</span>
            <span className="hidden sm:inline text-white/40 font-mono text-[0.58rem]">[ESC]</span>
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">➔</span>
          </button>
        )}
      </div>

      {/* Bottom Cinematic Letterbox Bar */}
      <div
        className={`fixed inset-x-0 bottom-0 h-14 sm:h-16 bg-[#05080b]/92 backdrop-blur-md border-t border-white/10 px-4 sm:px-8 flex items-center justify-between transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpening ? "translate-y-full" : "translate-y-0"
        }`}
      >
        {/* Left: Move & Notation Tracker */}
        <div className="flex items-center gap-3">
          <span className="font-mono text-[0.7rem] tracking-[0.12em] text-[#fff1b8] font-semibold bg-white/10 px-2 py-0.5 rounded">
            {moveNotation}
          </span>
          <span className="hidden sm:inline font-mono text-[0.66rem] tracking-[0.1em] text-white/50 uppercase">
            {phaseName}
          </span>
        </div>

        {/* Center: Live percentage badge */}
        <div className="hidden md:flex items-center gap-2 font-mono text-[0.65rem] tracking-[0.14em] text-white/40 uppercase">
          <span>INITIALIZING</span>
          <span className="text-[#f3d35c] font-medium">{Math.round(progress * 100)}%</span>
        </div>

        {/* Right: Portfolio Identity */}
        <div className="flex items-center gap-2 font-mono text-[0.68rem] tracking-[0.12em] text-white/60 uppercase">
          <span className="text-white/30 hidden sm:inline">Portfolio ·</span>
          <span className="text-white font-medium">Arun Mehta</span>
        </div>

        {/* Sleek Progress Hairline along the top of bottom bar */}
        <div className="absolute top-0 inset-x-0 h-[2px] bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#b5852a] via-[#f1cf76] to-[#fff1b8] transition-[width] duration-150 ease-out shadow-[0_0_8px_rgba(241,207,118,0.6)]"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
