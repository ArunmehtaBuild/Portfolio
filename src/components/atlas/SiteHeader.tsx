"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { useActiveStop } from "./ActiveStop";
import { Logo } from "./Logo";

// Fixed header on the home page. Transparent over the hero, frosted once you scroll.
// The current section's name slides in as you move; a hairline shows overall progress.
export function SiteHeader() {
  const { stops, index } = useActiveStop();
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));
  const current = stops[index];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,backdrop-filter,border-color,box-shadow] duration-500 ${
        scrolled
          ? "border-b border-line/80 bg-bg/85 backdrop-blur-md shadow-[0_4px_24px_-10px_rgba(0,0,0,0.06)]"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 sm:h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo />

        <nav
          aria-label="Sections"
          className="hidden items-center gap-1 rounded-full border border-line/60 bg-card/40 p-1 backdrop-blur-sm lg:flex shadow-xs"
        >
          {stops.slice(1).map((stop) => (
            <a
              key={stop.id}
              href={`#${stop.id}`}
              aria-current={stop.id === current.id ? "location" : undefined}
              className={`relative rounded-full px-3.5 py-1.5 font-mono text-[0.72rem] tracking-[0.11em] uppercase transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                stop.id === current.id ? "font-semibold text-bg" : "font-medium text-muted hover:text-fg hover:bg-fg/[0.04]"
              }`}
            >
              {stop.id === current.id && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full bg-accent shadow-xs"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{stop.label}</span>
            </a>
          ))}
        </nav>

        {/* Phones: the current section's name instead of the full nav. */}
        <div
          className="flex shrink-0 items-center gap-2 rounded-full border border-line/60 bg-card/45 px-2.5 py-1 font-mono text-[0.68rem] tracking-[0.1em] uppercase backdrop-blur-sm lg:hidden"
          aria-hidden="true"
        >
          <span className="text-accent font-semibold">{String(index).padStart(2, "0")}</span>
          <span className="relative h-4 w-20 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={current.id}
                className="absolute inset-0 font-medium"
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                exit={{ y: "-110%" }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                {current.label}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>
      </div>
      <motion.div
        aria-hidden="true"
        style={{ scaleX: scrollYProgress }}
        className="absolute bottom-[-1px] left-0 h-[1.5px] w-full origin-left bg-accent/90"
      />
    </header>
  );
}
