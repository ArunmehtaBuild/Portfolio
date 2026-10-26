import { about } from "@/data/profile";
import { Portrait } from "../hero/Portrait";
import { FadeUp, SplitWords } from "../motion/Reveal";
import { SectionHead } from "./SectionHead";

// Who Arun is in one screen: a lead line, a few short paragraphs, quick facts,
// and what's next.
export function About() {
  return (
    <section id="about" data-stop="about" aria-labelledby="about-title" className="mx-auto max-w-7xl px-5 pt-20 pb-12 sm:px-8 sm:pt-28 sm:pb-16">
      <SectionHead index="01" label="About" id="about-title" accent="Who" title="I am" />

      <div className="mt-14 grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <p className="font-serif text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.12] text-fg [-webkit-text-stroke:0.022em_currentColor]">
            <SplitWords text={about.lead} stagger={0.025} />
          </p>
          <p className="mt-5 border-l-2 border-accent pl-4 font-serif text-[clamp(1.25rem,2vw,1.6rem)] leading-[1.3] text-accent italic">{about.leadNote}</p>
          <FadeUp delay={0.15} className="mt-8 space-y-5 text-[1.08rem] leading-[1.7] text-muted">
            {about.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </FadeUp>
        </div>

        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <div className="w-full max-w-[20rem] lg:max-w-[22rem]">
            <Portrait />
          </div>
        </div>
      </div>

      <FadeUp delay={0.25} className="mt-14 border-t border-line pt-8 sm:mt-16 sm:pt-10">
        <dl className="grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-8 lg:gap-12">
          {about.facts.map((fact) => (
            <div key={fact.label} className="border-l-2 border-accent/40 pl-4 transition-colors hover:border-accent">
              <dt className="label">{fact.label}</dt>
              <dd className="mt-1.5 text-[1rem] font-medium leading-snug sm:text-[1.05rem]">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </FadeUp>
    </section>
  );
}
