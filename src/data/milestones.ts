import type { Rich, Source } from "./types";

export type MilestoneBadge = "winner" | "runner-up" | "finalist" | "incubation" | "cleared";

export interface MilestoneImage {
  file: string;
  caption: string;
  kind?: "certificate" | "trophy" | "award" | "summit";
  width?: number;
  height?: number;
}

export interface Milestone {
  id: string;
  event: string;
  result: string;
  rankBadge: MilestoneBadge;
  date?: string;
  detail?: Rich;
  projectSlug?: string;
  projectName?: string;
  images?: MilestoneImage[];
  source: Source;
}

const arun = (note: string): Source => ({ status: "confirmed", source: `Arun Mehta, ${note}`, checkedOn: "2026-10-14" });
const fromFile = (what: string, checkedOn = "2026-10-25"): Source => ({ status: "verified", source: `${what}, provided by Arun`, checkedOn });
const teamWriteUp: Source = {
  status: "team-reported",
  source: "Team write-up, atharvportfolio-wheat.vercel.app (Arun was on the team; project not named)",
  checkedOn: "2026-10-14",
};

export const milestones: Milestone[] = [
  {
    id: "vibeforge-26",
    event: "VibeForge’26 · ADGIPS E-Cell",
    result: "Winner",
    rankBadge: "winner",
    date: "April 2026",
    detail: "Team victory at the flagship entrepreneurship hackathon, awarded trophy and prize winner certificate.",
    images: [
      {
        file: "vibeforge-award.jpg",
        caption: "Award Ceremony · Receiving trophy & certificate on stage",
        kind: "award",
        width: 1247,
        height: 1600,
      },
      {
        file: "vibeforge-trophy.jpg",
        caption: "Winner Trophy & Certificate · ADGIPS E-Cell",
        kind: "trophy",
        width: 1280,
        height: 939,
      },
      {
        file: "vibeforge-certificate.jpg",
        caption: "Prize Winner Certificate · ADGIPS E-Cell",
        kind: "certificate",
        width: 3504,
        height: 2440,
      },
    ],
    source: teamWriteUp,
  },
  {
    id: "t-hacks-8",
    event: "IEEE T-Hacks 8.0 · Technorax V11.0",
    result: "2nd place",
    rankBadge: "runner-up",
    date: "April 2026",
    detail: "With FinStar, among 200+ teams. Built financial literacy game engine and interactive modules.",
    projectSlug: "finstar",
    projectName: "FinStar",
    images: [
      {
        file: "t-hacks-8.jpg",
        caption: "Second Position Certificate · IEEE ADGIPS",
        kind: "certificate",
        width: 3520,
        height: 2552,
      },
    ],
    source: arun("certificate; team count confirmed 2026-10-15"),
  },
  {
    id: "hack-and-seek-nsut",
    event: "Hack & Seek: Tech Hunt · Innovision 2025",
    result: "2nd Position",
    rankBadge: "runner-up",
    date: "March 2025",
    detail: "Second position in DevComm NSUT's flagship technical treasure hunt and rapid problem-solving challenge.",
    images: [
      {
        file: "hack-and-seek-nsut.jpg",
        caption: "Second Position Certificate · DevComm NSUT",
        kind: "certificate",
        width: 3560,
        height: 2520,
      },
    ],
    source: fromFile("Innovision 2025 NSUT certificate PDF", "2026-10-25"),
  },
  {
    id: "shloka-decode",
    event: "Shloka Decode 2.0 · NSUT",
    result: "Winner",
    rankBadge: "winner",
    date: "March 2025",
    detail: "We had 8 hours to decode Sanskrit shlokas given live and build a website around them. I did the decoding and its code.",
    source: arun("certificate"),
  },
  {
    id: "codeveda-2",
    event: "CodeVeda 2.0 · ThoughtWorks",
    result: "Finalist",
    rankBadge: "finalist",
    date: "October 2025",
    detail: "National finalist among 2,000+ participants across India, held on-site at ThoughtWorks Gurugram.",
    images: [
      {
        file: "codeveda-2.jpg",
        caption: "Finalist Certificate · CodeVeda 2.0 ThoughtWorks",
        kind: "certificate",
        width: 1024,
        height: 740,
      },
    ],
    source: arun("2026-10-15"),
  },
  {
    id: "blueprint-2026",
    event: "Blueprint 2026 · eDC IIT Delhi",
    result: "Selected for incubation",
    rankBadge: "incubation",
    date: "January 2026",
    detail: "Team pitch selected for venture incubation at the BECon 2026 Incubator Summit.",
    images: [
      {
        file: "becon-2026-incubator-summit.jpg",
        caption: "BECon 2026 Incubator Summit · eDC IIT Delhi",
        kind: "summit",
        width: 818,
        height: 1174,
      },
    ],
    source: teamWriteUp,
  },
  {
    id: "sih-2026",
    event: "Smart India Hackathon 2026",
    result: "Internal round cleared",
    rankBadge: "cleared",
    date: "October 2026",
    detail: "Submitted OKEANOS and NETWM from ADGITM. Result due November 2026.",
    projectSlug: "okeanos",
    projectName: "OKEANOS & NETWM",
    source: arun("2026-10-14"),
  },
  {
    id: "bytecode-7",
    event: "Bytecode · HackWithBVP 7.0",
    result: "4th position",
    rankBadge: "finalist",
    date: "October 2026",
    detail: "With Onyx, building automated security triage and verified GitHub pull request remediation.",
    projectSlug: "onyx",
    projectName: "Onyx",
    source: arun("2026-10-14"),
  },
];
