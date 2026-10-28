"use client";

import { motion, useMotionTemplate, useScroll, useTransform } from "motion/react";
import { profile } from "@/data/profile";
import { FadeUp, SplitWords } from "../motion/Reveal";

// Hero: one full screen on the page's centred grid. The name sits low on the left, the gold
// pawn owns the right half, and a single row under a hairline holds the line about the work
// and the buttons. Nothing else, so the first screen stays calm.
export function Hero() {
  // The name fades out by window scroll in pixels (the hero is always the top of the page).
  // The buttons below stay crisp so they can still be read and used.
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [40, 520], [1, 0]);
  const y = useTransform(scrollY, [0, 560], [0, -90]);
  const blur = useTransform(scrollY, [40, 520], [0, 14]);
  const filter = useMotionTemplate`blur(${blur}px)`;

  const links = [
    ...profile.links,
    { label: "Email", href: `mailto:${profile.email}` },
    ...(profile.resumeHref ? [{ label: "Résumé", href: profile.resumeHref }] : []),
  ];

  return (
    <section id="origin" data-stop="origin" aria-labelledby="origin-title" className="relative isolate overflow-hidden">
      <div className="relative mx-auto flex min-h-[100svh] w-full max-w-7xl flex-col px-5 pt-20 pb-12 sm:px-8 sm:pt-28 sm:pb-10">
        {/* Landscape screens: the board fades into the page above the hairline, so the details
            sit on clean ground, like a caption under the picture. */}
        <div aria-hidden="true" className="hero-fade-bottom pointer-events-none absolute inset-x-[-50vw] bottom-0 -z-10" />
        {/* Portrait screens: a stage at the top for the pawn, like a picture above its caption. */}
        <div aria-hidden="true" className="hero-stage" />

        {/* The name sits low, just above the hairline, so name and board fill the top three
            quarters of the screen and the details sit below. */}
        <motion.div style={{ opacity, y, filter }} className="flex flex-1 flex-col justify-end pt-6 pb-6 sm:pt-10 sm:pb-12">
          <div className="relative max-w-2xl lg:max-w-3xl">
            {/* Portrait screens: the board fades out just above the text. */}
            <div aria-hidden="true" className="hero-fade-text pointer-events-none absolute inset-x-[-50vw] -top-20 -z-10 h-[200vh]" />
            <FadeUp immediate className="flex flex-wrap items-center gap-x-3 gap-y-2">
              {profile.tagline.map((part, i) => (
                <span key={part} className="flex items-center gap-2.5 font-mono text-[0.72rem] sm:text-[0.76rem] tracking-[0.14em] text-muted uppercase">
                  {i > 0 && <span aria-hidden="true" className="size-1 rounded-full bg-accent/80" />}
                  {part}
                </span>
              ))}
            </FadeUp>

            {/* One heavy face for both lines; the surname sits on a gold plate cast like the pawn. */}
            <h1 id="origin-title" className="name-display mt-5 sm:mt-7 text-[clamp(3.6rem,10vw,9.8rem)] leading-[0.88] tracking-[-0.02em]">
              <span className="block">
                <SplitWords text="Arun" immediate delay={0.05} />
              </span>
              <span className="mt-[0.04em] sm:mt-[0.05em] block">
                <span className="relative -ml-[0.06em] inline-block px-[0.08em] py-[0.02em]">
                  <motion.span
                    aria-hidden="true"
                    data-reveal=""
                    className="gold-plate absolute inset-0 origin-left"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
                  />
                  <span className="relative">
                    <SplitWords text="Mehta" immediate delay={0.2} />
                  </span>
                </span>
              </span>
            </h1>
          </div>
        </motion.div>

        {/* One row under a hairline: the line about the work and the buttons */}
        <FadeUp immediate delay={0.3} className="border-t border-line/80 pt-7 sm:pt-9">
          <div className="flex flex-col gap-7 sm:gap-8 max-w-xl lg:max-w-2xl">
            <p className="font-serif text-[clamp(1.55rem,2.8vw,2.35rem)] leading-[1.2] tracking-[-0.015em] text-fg [text-wrap:balance]">
              {profile.headline}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-3">
              <a
                href="#projects"
                className="group mr-2 inline-flex min-h-[46px] items-center gap-3 rounded-full bg-fg px-6 py-3.5 font-mono text-[0.78rem] font-medium tracking-[0.08em] text-bg uppercase shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                See my work
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-y-0.5">↓</span>
              </a>
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  {...(link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="group inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-[0.74rem] tracking-[0.1em] text-muted uppercase transition-all duration-200 hover:text-fg hover:bg-fg/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {link.label}
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
                </a>
              ))}
            </div>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
