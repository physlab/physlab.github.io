import { defineConfig } from "vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// @ts-expect-error — .mjs без типів
import { legacyColorsPostcss } from "./scripts/legacy-colors.mjs";
// @ts-expect-error — .mjs без типів
import { appVersionDefine } from "./scripts/app-version.mjs";
import tsConfigPaths from "vite-tsconfig-paths";

/**
 * Офлайн-збірка для архівів «Скачати роботу» (див. src/offline/main.tsx).
 *
 * - один скрипт assets/app.js у форматі iife (без type="module"), бо модулі
 *   не працюють при відкритті файлу з диска;
 * - картинки — окремими файлами без хешу в назві; у JS на них посилається
 *   window.__physlabAsset(...), а архів кладе їх у assets/images.js;
 * - шрифти формул (woff2) вбудовуються прямо в app.css.
 *
 * Результат — dist/offline; scripts/offline-manifest.mjs складає список
 * файлів для кожної роботи.
 */
export default defineConfig({
  // версія й дата релізу для плашки в куті сторінок
  define: appVersionDefine(),
  // запасні rgb-кольори для старих браузерів (Chrome < 111, напр. Windows 7)
  css: { postcss: { plugins: [legacyColorsPostcss()] } },
  base: "./",
  plugins: [viteReact(), tailwindcss(), tsConfigPaths()],
  publicDir: false,
  build: {
    outDir: "dist/offline",
    emptyOutDir: true,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 8000,
    assetsInlineLimit: (file: string) => file.endsWith(".woff2"),
    rollupOptions: {
      input: "src/offline/main.tsx",
      output: {
        format: "iife",
        inlineDynamicImports: true,
        entryFileNames: "assets/app.js",
        assetFileNames: (info) =>
          (info.names?.[0] ?? info.name ?? "").endsWith(".css")
            ? "assets/app.css"
            : "assets/[name][extname]",
      },
    },
  },
  experimental: {
    renderBuiltUrl(filename, { hostType }) {
      if (hostType === "js") {
        return { runtime: `window.__physlabAsset(${JSON.stringify(filename)})` };
      }
      return { relative: true };
    },
  },
});
