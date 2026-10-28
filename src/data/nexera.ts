import type { Source, Stat, Tone, WorkItem } from "./types";

// Public figures from nexeraofficial.in and the IPUNEX YouTube channel. Re-check them
// on the day of every release and update NEXERA_CHECKED_ON (see content/nexera.md).
export const NEXERA_CHECKED_ON = "2026-10-14";

const site = (note: string): Source => ({
  status: "verified",
  source: `nexeraofficial.in homepage${note}`,
  checkedOn: NEXERA_CHECKED_ON,
});

const arun: Source = {
  status: "confirmed",
  source: "Arun Mehta, 2026-10-14 (content/nexera.md)",
  checkedOn: "2026-10-14",
};

export const nexera = {
  slug: "nexera",
  index: 1,
  mapLabel: "Nexera",
  bearing: "Region 01 · GGSIPU, Delhi · 28.59°N 77.02°E",
  title: "Students lost in scattered material",
  statement: "Everything a GGSIPU semester asks of you, in one place.",
  tone: "sand" as Tone,
  project: "Nexera",
  role: "Director & COO",
  period: "Oct 2025 – present",
  href: "https://nexeraofficial.in/",

  problem:
    "A GGSIPU semester asks a lot of students, and the help they need is scattered across group chats, random PDFs and one-shot videos. It’s hard to know what to study, where to find it, or who to ask.",

  whatNexeraDoes:
    "Nexera brings it together. **IPUNEX** covers academics (syllabus, free notes and PYQs, lectures and exam-focused courses), **SkillX** covers skills beyond exams, and **IPUClan** connects GGSIPU college communities in one place.",

  running: [
    {
      title: "Departments & Workflows",
      text: "I oversee core departments and coordinate the workflows that keep Nexera running, from paid batches to the IPUNEX YouTube channel.",
    },
    {
      title: "Site Content",
      text: "I manage the content workflow for the platform, coordinating what gets published and making sure students have access to the right learning materials.",
    },
    {
      title: "Batch Launches",
      text: "I coordinate batch launches end to end, bringing together content, people, and timelines to give students a smooth experience from enrolment to exams.",
    },
    {
      title: "Campus Ambassador Program",
      text: "I designed the program's workflow and built the system behind it, turning the process into something the team can manage and run.",
    },
  ] satisfies WorkItem[],

  launches: [
    { when: "May – Jun 2026", what: "End-semester batches" },
    { when: "Jul 2026", what: "DSA batch" },
    { when: "Sep 2026", what: "GGSIPU mid-semester batches" },
  ],

  stats: [
    { value: "3,500+", label: "students enrolled in exam-focused premium courses", source: site(", confirmed by Arun") },
    { value: "9.8K+", label: "members in the WhatsApp community", source: site("") },
    {
      value: "3.5K+",
      label: "subscribers on the IPUNEX YouTube channel",
      source: { status: "verified", source: "youtube.com/@ipunexofficial showed 3.62K", checkedOn: NEXERA_CHECKED_ON },
    },
    { value: "700+", label: "free notes and previous-year papers", source: site("") },
    { value: "40+", label: "GGSIPU colleges on IPUClan", source: site("") },
  ] satisfies Stat[],

  building: [
    {
      heading: "Campus Ambassador System",
      title: "Campus Ambassador System",
      text: "Designed the workflow and built its UI and backend, connecting the database to manage the ambassador process in one system.",
      skills: ["UI Development", "Backend Logic", "Database Integration"],
    },
    {
      heading: "Super Admin Dashboard",
      title: "Super Admin Dashboard",
      text: "Built a tabbed dashboard from the ground up for revenue reporting, user management, password resets, and access control. Added course-level sales breakdowns and date filters, backed by API endpoints to help the team track platform performance.",
      skills: ["Dashboard Engineering", "APIs", "Data Filtering"],
    },
    {
      heading: "Authentication Flows",
      title: "Authentication Flows",
      text: "Worked on the sign-in and sign-up experience, implementing the entry points students use to access the platform and making the authentication flow part of a consistent product experience.",
      skills: ["Authentication", "UI Development"],
    },
    {
      heading: "Content Delivery & Infrastructure",
      title: "Content Delivery & Infrastructure",
      text: "Worked on the infrastructure behind lecture and paid-note delivery through Bunny, helping ensure learning materials reach students reliably.",
      skills: ["Bunny", "Content Delivery", "Infrastructure"],
    },
  ],

  lesson:
    "Most problems in a growing company are coordination problems. Being able to fix the tool yourself makes coordination much faster.",

  contributionSource: arun,
};
