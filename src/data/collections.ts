export interface Collection {
  slug: string;
  title: string;
  blurb: string;
  icon: string;
  projectIds: string[];
}

export const COLLECTIONS: Collection[] = [
  {
    slug: "kiwi-browser",
    title: "Kiwi Browser",
    icon: "local:kiwi_browser",
    projectIds: [
      "kiwibrowser/src.next",
      "d3ward/nextntp",
      "d3ward/kiwihub",
      "d3ward/Apteryx-Game",
    ],
    blurb:
      "Years contributing extensions, tooling and a game to the Kiwi Browser ecosystem.",
  },
  {
    slug: "scriptz-toolz",
    title: "Scriptz & Toolz",
    icon: "local:toolz",
    projectIds: ["d3ward/scriptz", "d3ward/toolz"],
    blurb: "A grab bag of userscripts and small web utilities.",
  },
  {
    slug: "techlore",
    title: "Techlore",
    icon: "local:techlore",
    projectIds: ["techlore/website"],
    blurb: "Contributions to the Techlore privacy/security education website.",
  },
];
