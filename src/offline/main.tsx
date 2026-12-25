/**
 * Точка входу офлайн-версії роботи (архів «Скачати роботу»).
 *
 * Збирається окремо (vite.offline.config.ts) у звичайний скрипт без модулів,
 * тому сторінка відкривається подвійним клацанням з диска (file://).
 * Яку роботу показати, вказує index.html в архіві:
 *   window.__PHYSLAB_OFFLINE__ = { slug: "...", graph: "manual" }
 * Режим графіка можна перевизначити в адресі: index.html?graph=photo
 */
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../styles.css";
import { getLab, variantInfo } from "@/labs/registry";
import { isAvailable } from "@/labs/types";
import { LabShell } from "@/components/lab/lab-shell";
import { GraphModeProvider, parseGraphMode } from "@/components/lab/graph-task";
import { OopProvider, parseOopLevel } from "@/components/lab/oop-context";
import { LabOptionsProvider, parseOff, parseOn } from "@/components/lab/lab-options";
import { applyTheme, type FontSizeId, type ThemeId } from "@/lib/theme";
import { VersionBadge } from "@/components/site/version-badge";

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
  const params = new URLSearchParams(window.location.search);
  const track = parseOn(params.get("track") ?? config?.track);
  const ready = lab;
  const Content = lab.Content;
  document.title = `${lab.title} — PhysLabs`;

  // озвучення: з адреси / архіву; кнопка на сторінці змінює адресу без перезавантаження
  function OfflineApp() {
    const [voice, setVoiceState] = useState(!parseOff(params.get("voice") ?? config?.voice));
    const setVoice = (on: boolean) => {
      setVoiceState(on);
      try {
        const u = new URL(window.location.href);
        if (on) u.searchParams.delete("voice");
        else u.searchParams.set("voice", "0");
        window.history.replaceState(null, "", u);
      } catch {
        /* file:// у деяких браузерах */
      }
    };
    return (
      <LabOptionsProvider value={{ track, voice, setVoice }}>
        <OopProvider value={oop}>
          <GraphModeProvider value={graph}>
            <LabShell lab={ready} variant={variantInfo(ready)}>
              <Content />
            </LabShell>
          </GraphModeProvider>
        </OopProvider>
      </LabOptionsProvider>
    );
  }

  createRoot(rootEl).render(
    <StrictMode>
      <OfflineApp />
      <VersionBadge />
    </StrictMode>,
  );
}
