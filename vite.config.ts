import { defineConfig } from "vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// @ts-expect-error — .mjs без типів
import { legacyColorsPostcss } from "./scripts/legacy-colors.mjs";
// @ts-expect-error — .mjs без типів
import { appVersionDefine } from "./scripts/app-version.mjs";
import tsConfigPaths from "vite-tsconfig-paths";
import { tanstackRouter } from "@tanstack/router-plugin/vite";

// GitHub Pages project sites are served from https://<user>.github.io/<repo>/,
// so every asset URL needs that "/<repo>/" prefix baked in at build time.
// The deploy workflow (.github/workflows/deploy.yml) sets BASE_PATH to
// "/<repo-name>/" automatically; it defaults to "/" for local dev and for
// user/org pages (a repo named "<user>.github.io").
const base = process.env.BASE_PATH ?? "/";

export default defineConfig({
  // версія й дата релізу для плашки в куті сторінок
  define: appVersionDefine(),
  // запасні rgb-кольори для старих браузерів (Chrome < 111, напр. Windows 7)
  css: { postcss: { plugins: [legacyColorsPostcss()] } },
  base,
  plugins: [
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    viteReact(),
    tailwindcss(),
    tsConfigPaths(),
  ],
  build: {
    outDir: "dist",
    rollupOptions: {
      output: {
        // GitHub Pages runs Jekyll, which refuses to serve files whose name
        // starts with "_" (e.g. the "_slug" route chunk). Strip the leading
        // underscore from generated chunk/asset names so every file is served.
        chunkFileNames: "assets/chunk-[name]-[hash].js",
        entryFileNames: "assets/entry-[name]-[hash].js",
        assetFileNames: "assets/asset-[name]-[hash][extname]",
      },
    },
  },
});
