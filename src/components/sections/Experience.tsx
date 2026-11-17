import { nexera } from "@/data/nexera";
import { FadeUp } from "../motion/Reveal";
import { RunBuildTabs } from "../region/RunBuildTabs";
import { StatRow } from "../region/StatRow";
import { RichText } from "../RichText";
import { SectionHead } from "./SectionHead";

// Work experience. Kept separate from Projects: this is the role Arun holds, not a team build.
export function Experience() {
  const build = nexera.building.map((b) => ({ title: b.heading, text: b.text }));

  return (
    <section id="experience" aria-labelledby="experience-title" className="relative mx-auto max-w-7xl px-5 pt-12 pb-24 sm:px-8 sm:pt-16 sm:pb-32">
      {/* Desktop stop anchor: triggers dark palette at the top of Experience on desktop viewports */}
      <div className="hidden lg:block absolute inset-x-0 top-0 h-10 pointer-events-none" data-stop="experience" />

      {/* Mobile lighter-theme stop anchor: keeps ivory tone active across section heading */}
      <div className="relative">
        <div className="lg:hidden absolute inset-0 pointer-events-none" data-stop="about" />
        <SectionHead id="experience-title" accent="Where" title="I work" />
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-16">
        {/* Role card */}
        <FadeUp className="relative lg:col-span-4">
          {/* Mobile lighter-theme stop anchor: preserves ivory tone through Nexera role card until launches */}
          <div className="lg:hidden absolute inset-0 pointer-events-none" data-stop="about" />
          <div className="lg:sticky lg:top-28">
            <p className="label">{nexera.period}</p>
            <h3 className="wide mt-4 text-[clamp(2.2rem,4vw,3rem)] leading-none">{nexera.project}</h3>
            <p className="mt-3 text-[1.15rem] font-semibold">{nexera.role}</p>
            <div className="mt-5 space-y-3 text-[1rem] leading-[1.65] text-muted max-lg:text-fg/85">
              {nexera.whatNexeraDoes.split("\n\n").map((para, i) => (
                <p key={i}>
                  <RichText text={para} />
                </p>
              ))}
            </div>
            <a
              href={nexera.href}
              target="_blank"
              rel="noreferrer"
              className="group mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-md font-mono text-[0.78rem] tracking-[0.06em] text-accent uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              nexeraofficial.in
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-0.5">↗</span>
            </a>

            <div className="mt-8">
              <p className="label mb-3">Launches I ran in 2026</p>
              <ul className="flex flex-wrap gap-2">
                {nexera.launches.map((l) => (
                  <li key={l.what} className="rounded-full border border-line px-3 py-1.5 text-[0.85rem] max-lg:bg-bg/40 max-lg:border-line/80 max-lg:text-fg">
                    <span className="font-mono text-[0.72rem] text-muted max-lg:text-muted">{l.when}</span> · {l.what}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </FadeUp>

        <div className="relative space-y-14 lg:col-span-8">
          {/* Mobile dark-theme stop anchor: transitions to ink right before Running it & Building it */}
          <div className="lg:hidden absolute top-0 inset-x-0 h-4 pointer-events-none" data-stop="experience" />
          <RunBuildTabs run={nexera.running} build={build} />
          <StatRow stats={nexera.stats} caption="Nexera’s scale · company figures" compact />
        </div>
      </div>
    </section>
  );
}
