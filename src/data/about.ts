import { COLLECTIONS, type Collection } from "@data/collections";

export interface AboutFact {
  icon: string;
  label: string;
}

export interface AboutMilestone {
  when: string;
  title: string;
  text: string;
  current?: boolean;
}

export interface AboutLink {
  label: string;
  href: string;
  icon: string;
}

/** Illustration floating on the empty side of the timeline (md+). */
export type AboutScene = "hello" | "code" | "work" | "orbit";

export interface AboutChapter {
  /** Short label shown above the title. */
  eyebrow: string;
  title: string;
  /** Icon on the timeline node. */
  icon: string;
  scene: AboutScene;
  paragraphs: string[];
  facts?: AboutFact[];
  /** Collections from the home page, rendered as small project tiles. */
  collections?: Collection[];
  milestones?: AboutMilestone[];
  links?: AboutLink[];
}

export const ABOUT_INTRO = {
  title: "About me",
  lead: "The short version: who I am, what I build, and where the line has taken me so far.",
};

const collection = (slug: string) => COLLECTIONS.find((c) => c.slug === slug)!;

export const ABOUT_CHAPTERS: AboutChapter[] = [
  {
    eyebrow: "Ciao!",
    title: "Hi, I'm Eduard 👋",
    icon: "tabler:user-heart",
    scene: "hello",
    paragraphs: [
      "I'm a front-end developer from Rome who likes turning ideas into interfaces that feel quick, look sharp and simply make sense.",
      'I sweat the details most people never notice: the spacing, the timing of an animation, the empty state nobody designed. That\'s usually where "good" turns into "right".',
    ],
    facts: [
      { icon: "tabler:map-pin", label: "Rome, Italy" },
      { icon: "tabler:code", label: "Front-end" },
      { icon: "tabler:brand-open-source", label: "Open source" },
    ],
  },
  {
    eyebrow: "Open source",
    title: "Building in the open",
    icon: "tabler:git-merge",
    scene: "code",
    paragraphs: [
      "Open source is where I learned the craft: ship in public, read other people's code, give something back. Most of my side work lives in the Kiwi Browser community (extensions, guides, scripts and even a small game), and I helped build the Techlore website.",
      "One rule for everything I publish: no ads, no tracking cookies, no data it doesn't need.",
    ],
    collections: [collection("kiwi-browser"), collection("techlore")],
  },
  {
    eyebrow: "2017 → today",
    title: "Where I've worked",
    icon: "tabler:briefcase-2",
    scene: "work",
    paragraphs: ["From freelance gigs to a product that keeps networks safe."],
    milestones: [
      {
        when: "2017",
        title: "Freelance",
        text: "Online shops, blogs and landing pages for all kinds of clients: a crash course in shipping for real people.",
      },
      {
        when: "2022 → now",
        title: "Software Engineer at DNSFilter",
        text: "Building cloud-based DNS filtering that helps keep people and networks safe, at a company whose values match my own.",
        current: true,
      },
    ],
  },
  {
    eyebrow: "Still going",
    title: "Beyond the day job",
    icon: "tabler:rocket",
    scene: "orbit",
    paragraphs: [
      "After hours I keep tinkering: side projects, experiments like this very page, and open source contributions whenever time allows.",
      "Giving back to the communities that taught me is still my favourite part. If something here helped you, say hi!",
    ],
    links: [
      { label: "Projects", href: "/#projects", icon: "tabler:layout-grid" },
      { label: "What I use", href: "/esae", icon: "tabler:rocket" },
      {
        label: "GitHub",
        href: "https://github.com/d3ward",
        icon: "thesvg:github",
      },
      {
        label: "Twitter",
        href: "https://twitter.com/d3ward_",
        icon: "thesvg:x",
      },
    ],
  },
];
