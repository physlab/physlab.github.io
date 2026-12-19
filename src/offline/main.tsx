/**
 * Точка входу офлайн-версії роботи (архів «Скачати роботу»).
 *
 * Збирається окремо (vite.offline.config.ts) у звичайний скрипт без модулів,
 * тому сторінка відкривається подвійним клацанням з диска (file://).
 * Яку роботу показати, вказує index.html в архіві:
 *   window.__PHYSLAB_OFFLINE__ = { slug: "...", graph: "manual" }
 * Режим графіка можна перевизначити в адресі: index.html?graph=photo
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../styles.css";
import { getLab, variantInfo } from "@/labs/registry";
import { isAvailable } from "@/labs/types";
import { LabShell } from "@/components/lab/lab-shell";
import { GraphModeProvider, parseGraphMode } from "@/components/lab/graph-task";
import { OopProvider, parseOopLevel } from "@/components/lab/oop-context";
import { applyTheme, type FontSizeId, type ThemeId } from "@/lib/theme";

declare global {
  interface Window {
    __PHYSLAB_ASSETS__?: Record<string, string>;
    __physlabAsset?: (file: string) => string;
  }
}

// Картинки лежать в assets/images.js як data:-адреси: з file:// браузер не
// дає html2canvas «читати» звичайні файли, і PDF не сформувався б.
window.__physlabAsset = (file: string) => {
  const name = file.split("/").pop() ?? file;
  return window.__PHYSLAB_ASSETS__?.[name] ?? `assets/${name}`;
};

try {
  applyTheme(
    (localStorage.getItem("physlab-theme") as ThemeId) || "light",
    (localStorage.getItem("physlab-font") as FontSizeId) || "md",
  );
} catch {
  /* file:// у деяких браузерах без localStorage */
}

const config = window.__PHYSLAB_OFFLINE__;
const rootEl = document.getElementById("root")!;
const lab = config ? getLab(config.slug) : undefined;

if (!lab || !isAvailable(lab)) {
  rootEl.textContent = "Роботу не знайдено. Перевірте, що архів розпаковано повністю.";
} else {
  const urlGraph = new URLSearchParams(window.location.search).get("graph");
  const graph = parseGraphMode(urlGraph ?? config?.graph);
  const oop = parseOopLevel(new URLSearchParams(window.location.search).get("oop") ?? config?.oop);
  const Content = lab.Content;
  document.title = `${lab.title} — PhysLabs`;
  createRoot(rootEl).render(
    <StrictMode>
      <OopProvider value={oop}>
        <GraphModeProvider value={graph}>
          <LabShell lab={lab} variant={variantInfo(lab)}>
            <Content />
          </LabShell>
        </GraphModeProvider>
      </OopProvider>
    </StrictMode>,
  );
}
