import type { Link } from "./types";

export const profile = {
  name: "Arun Mehta",
  /** Chips under the name. */
  tagline: ["B.Tech CSE", "Backend · Systems · AI"],
  /** The hero line. Kept modest: a student who runs things and builds things. */
  headline: "I like understanding how systems work, and then building them.",
  subline: "Backends, APIs and the infrastructure underneath. I study CSE at GGSIPU, and I'm part of the team at Nexera.",
  location: "New Delhi, India",
  email: "arunmehta2812@gmail.com",
  /** Set to "/resume.pdf" once the revised résumé is in public/. Hidden while null. */
  resumeHref: null as string | null,
  links: [
    { label: "GitHub", href: "https://github.com/ArunmehtaBuild" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/arunmehtaa" },
  ] satisfies Link[],
};

export const about = {
  lead: "I'm Arun, I build things that matter.",
  paragraphs: [
    "I'm a third-year CSE undergraduate at GGSIPU who enjoys understanding how things work, exploring new ideas, and finding ways to turn them into something useful.",
    "At Nexera, I serve as Director & COO, leading operations while helping shape the platform's product and growth. I also contribute hands-on to development, gaining experience in both the engineering and business sides of building and growing a product.",
    "Along the way, I've worked on a variety of projects across applied AI, machine learning, software systems, cybersecurity, fintech, and agentic AI. Each project has given me the chance to learn something new, experiment with different technologies, and turn ideas into something people can actually use.",
  ],
  closing: "Good ideas matter most when you build them into something useful.",
  facts: [
    { label: "Currently", value: "Director & COO, Nexera" },
    { label: "Building", value: "Projects in AI · Ocean Science · Cybersecurity · Fintech" },
    { label: "Based in", value: profile.location },
  ],
};

export const offTheMap = [
  { heading: "Chess", text: "Over the board, for fun, and at offline chess events when I can." },
  { heading: "Outdoors", text: "Mountain trails, spontaneous adventures and a constant curiosity for what's out there." },
];
