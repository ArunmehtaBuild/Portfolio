import { about } from "@/data/profile";
import { Portrait } from "../hero/Portrait";
import { FadeUp, SplitWords } from "../motion/Reveal";
import { SectionHead } from "./SectionHead";

// Who Arun is in one screen: a lead line, a few short paragraphs, closing quote,
// and quick facts.
export function About() {
  return (
    <section id="about" data-stop="about" aria-labelledby="about-title" className="mx-auto max-w-7xl px-5 pt-16 pb-14 sm:px-8 sm:pt-22 sm:pb-20">
      <SectionHead index="01" label="About" id="about-title" accent="Who" title="I am" />

      <div className="mt-12 sm:mt-14 grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          {/* Lead heading — natural serif weight, single line, matching reference */}
          <p className="font-serif text-[clamp(1.85rem,3.4vw,2.85rem)] leading-[1.18] tracking-[-0.015em] text-fg">
            <SplitWords text={about.lead} stagger={0.025} />
          </p>
          {/* Short decorative gold bar below lead */}
          <div className="mt-2 h-[3px] w-24 rounded-full bg-accent" />
          {/* Paragraphs */}
          <FadeUp delay={0.15} className="mt-5 space-y-5 text-[1rem] sm:text-[1.05rem] leading-[1.72] text-fg/80 max-w-[42rem]">
            {about.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </FadeUp>
          {/* Closing italic quote with left accent border */}
          <FadeUp delay={0.25} className="mt-8">
            <p className="border-l-[3px] border-accent pl-5 font-serif text-[clamp(1.25rem,2vw,1.6rem)] leading-[1.4] text-accent italic">
              {about.closing}
            </p>
          </FadeUp>
        </div>

        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <div className="w-full max-w-[20rem] lg:max-w-[22rem]">
            <Portrait />
          </div>
        </div>
      </div>

      <FadeUp delay={0.35} className="mt-16 border-t border-line/80 pt-8 sm:mt-20 sm:pt-10">
        <dl className="grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-8 lg:gap-10">
          {about.facts.map((fact) => (
            <div
              key={fact.label}
              className="group border-l-2 border-accent/40 pl-4.5 transition-all duration-300 hover:border-accent"
            >
              <dt className="label text-[0.7rem] sm:text-[0.72rem] tracking-[0.14em] text-muted">
                {fact.label}
              </dt>
              <dd className="mt-1.5 font-sans text-[0.98rem] sm:text-[1.05rem] font-semibold text-fg tracking-[-0.01em] leading-snug">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </FadeUp>
    </section>
  );
}
