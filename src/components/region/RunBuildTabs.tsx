"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useId, useState } from "react";
import type { WorkItem } from "@/data/types";
import { RichText } from "../RichText";

interface Props {
  run: WorkItem[];
  build: WorkItem[];
}

// Nexera's two sides in one place: switch between running the company and building it.
// The pill slides between tabs and the cards swap with a short stagger. Cards flow into two
// balanced columns, each card only as tall as its text.
export function RunBuildTabs({ run, build }: Props) {
  const [tab, setTab] = useState<"run" | "build">("run");
  const id = useId();
  const items = tab === "run" ? run : build;
  const tabs = [
    { key: "run" as const, label: "Running it", hint: "Operations" },
    { key: "build" as const, label: "Building it", hint: "Engineering" },
  ];

  return (
    <div>
      <LayoutGroup id={id}>
        <div role="tablist" aria-label="What I do at Nexera" className="inline-flex rounded-full border border-line bg-card p-1.5">
          {tabs.map((t) => (
            <button
              key={t.key}
              role="tab"
              id={`${id}-${t.key}`}
              aria-selected={tab === t.key}
              aria-controls={`${id}-panel`}
              onClick={() => setTab(t.key)}
              className={`relative min-h-[44px] rounded-full px-5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:px-7 ${tab === t.key ? "text-bg" : "text-muted hover:text-fg"}`}
            >
              {tab === t.key && (
                <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-accent" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
              )}
              <span className="relative block text-[1rem] font-semibold">{t.label}</span>
              <span className="relative block font-mono text-[0.62rem] tracking-[0.12em] uppercase opacity-75">{t.hint}</span>
            </button>
          ))}
        </div>
      </LayoutGroup>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${tab}`} className="mt-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.ol
            key={tab}
            className="gap-3 md:columns-2"
            initial="hidden"
            animate="shown"
            exit="gone"
            variants={{ shown: { transition: { staggerChildren: 0.06 } } }}
          >
            {items.map((item, i) => (
              <motion.li
                key={item.title}
                variants={{
                  hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
                  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
                  gone: { opacity: 0, y: -12, transition: { duration: 0.18 } },
                }}
                className="group mb-3 flex break-inside-avoid flex-col rounded-2xl border border-line bg-card p-6 transition-colors hover:border-accent"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[0.82rem] font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <span className="block text-[1.2rem] leading-tight font-semibold text-fg">{item.title}</span>
                </div>
                <span className="mt-3 block text-[0.98rem] leading-[1.6] text-muted">
                  <RichText text={item.text} />
                </span>
                {item.skills && item.skills.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-sans text-[0.75rem] font-medium text-fg/80 backdrop-blur-xs transition-colors hover:border-accent/40 hover:text-fg"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </motion.li>
            ))}
          </motion.ol>
        </AnimatePresence>
      </div>

      {/* Without JS the tabs can't switch, so list the engineering side too. */}
      <noscript>
        <ol className="mt-3 grid gap-3 md:grid-cols-2">
          {build.map((item, i) => (
            <li key={item.title} className="flex flex-col rounded-2xl border border-line bg-card p-6">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[0.82rem] font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span className="block text-[1.2rem] font-semibold text-fg">{item.title}</span>
              </div>
              <span className="mt-3 block text-[0.98rem] leading-[1.6] text-muted">{item.text}</span>
              {item.skills && item.skills.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {item.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-sans text-[0.75rem] font-medium text-fg/80"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
      </noscript>
    </div>
  );
}
