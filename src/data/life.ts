export interface LifeLink {
  label: string;
  href: string;
  icon: string;
}

export const LIFE_BLURB =
  "Outside of code: open source communities, games, and long stretches away from the keyboard.";

// TODO: replace the Gaming entry with a real profile link once there's one to share.
export const LIFE_LINKS: LifeLink[] = [
  { label: "GitHub", href: "https://github.com/d3ward", icon: "thesvg:github" },
  { label: "Twitter", href: "https://twitter.com/d3ward_", icon: "thesvg:x" },
  { label: "Gaming", href: "#", icon: "tabler:device-gamepad" },
];
