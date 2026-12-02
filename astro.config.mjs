// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import icon from "@icy/icon";

export default defineConfig({
  site: "https://d3ward.github.io",
  output: "static",
  build: {
    inlineStylesheets: "auto",
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    icon({
      include: {
        tabler: ["*"], // Include all Tabler icons
        octicon: ["*"], // GitHub Octicons
        thesvg: ["*"], // Brand/social icons, monochrome (theme-adaptive via currentColor)
        "thesvg-color": ["*"], // Same icons with their official brand colors baked in
      },
    }),
  ],
});
