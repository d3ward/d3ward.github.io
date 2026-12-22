import { getEsaeItems } from "@utils/data";

export interface StackItem {
  name: string;
  icon: string;
}

export const STACK_LANGUAGES: StackItem[] = [
  { name: "TypeScript", icon: "thesvg-color:typescript" },
  { name: "Astro", icon: "thesvg:astro" },
  { name: "Tailwind CSS", icon: "tabler:brand-tailwind" },
  { name: "Bun", icon: "thesvg-color:bun" },
  { name: "JavaScript", icon: "thesvg-color:javascript" },
];

export function getStackTools(): StackItem[] {
  return getEsaeItems()
    .filter((item) => item.groups === "app" && item.tags.includes("development"))
    .map((item) => ({ name: item.name, icon: item.icon ?? "tabler:app-window" }));
}
