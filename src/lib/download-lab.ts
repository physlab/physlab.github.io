import type { LabDefinition } from "@/labs/types";
import { baseTitle, variantKind } from "@/labs/groups";
import type { GraphMode } from "@/components/lab/graph-task";

/**
 * «Скачати роботу архівом»: збирає zip прямо в браузері з файлів офлайн-збірки
 * (dist/offline, див. vite.offline.config.ts і scripts/offline-manifest.mjs).
 *
 * Архів:
 *   physlab-<slug>/
 *     index.html          — відкрити подвійним клацанням
 *     assets/app.js       — код сторінки
 *     assets/images.js    — картинки роботи (вбудовані, щоб PDF формувався з диска)
 *     ЯК ВІДКРИТИ.txt
 */

type Manifest = {
  common: string[];
  labs: Record<string, { images: string[] }>;
};

const OFFLINE_BASE = `${import.meta.env.BASE_URL ?? "/"}offline/`;

async function fetchOk(url: string): Promise<Response> {
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) throw new Error(`Не вдалося завантажити ${url} (${res.status})`);
  return res;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

export function archiveName(lab: LabDefinition): string {
  return `physlab-${lab.slug}`;
}

export async function downloadLabArchive(
  lab: LabDefinition,
  graph: GraphMode = "auto",
  onProgress?: (text: string) => void,
  oop = 0,
  opts: { track?: boolean; voice?: boolean } = {},
): Promise<void> {
  onProgress?.("Готуємо файли…");
  const [{ default: JSZip }, manifest] = await Promise.all([
    import("jszip"),
    fetchOk(`${OFFLINE_BASE}manifest.json`).then((r) => r.json() as Promise<Manifest>),
  ]);
  const entry = manifest.labs[lab.slug];
  if (!entry) throw new Error("Цієї роботи немає в офлайн-збірці. Оновіть сайт.");

  const folder = archiveName(lab);
  const zip = new JSZip();
  const dir = zip.folder(folder)!;

  // Код (стилі вбудовуються прямо в index.html: з диска браузер не дає
  // їх «прочитати», і PDF міг би вийти без оформлення)
  let css = "";
  for (const path of manifest.common) {
    if (path.endsWith(".css")) {
      css = await (await fetchOk(OFFLINE_BASE + path)).text();
      continue;
    }
    dir.file(path, await (await fetchOk(OFFLINE_BASE + path)).blob());
  }

  // Картинки → assets/images.js
  const images: Record<string, string> = {};
  let i = 0;
  for (const path of entry.images) {
    onProgress?.(`Картинки ${++i}/${entry.images.length}…`);
    const blob = await (await fetchOk(OFFLINE_BASE + path)).blob();
    images[path.split("/").pop()!] = await blobToDataUrl(blob);
  }
  dir.file(
    "assets/images.js",
    // Функцію оголошуємо тут: app.js звертається до картинок уже під час
    // завантаження, раніше, ніж виконається його власний код.
    `window.__PHYSLAB_ASSETS__ = ${JSON.stringify(images)};\n` +
      `window.__physlabAsset = function (f) { var n = f.split("/").pop(); return window.__PHYSLAB_ASSETS__[n] || "assets/" + n; };\n`,
  );

  const title = `${baseTitle(lab)} (${variantKind(lab)})`;
  const config = JSON.stringify({
    slug: lab.slug,
    graph,
    oop,
    ...(opts.track === false ? { track: 0 } : {}),
    ...(opts.voice === false ? { voice: 0 } : {}),
  });
  dir.file(
    "index.html",
    `<!doctype html>
<html lang="uk">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)} — PhysLabs</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@500;600;700&family=Manrope:wght@400;500;600;700&display=swap" />
<style>${css.replace(/<\/style/gi, "<\\/style")}</style>
<script>window.__PHYSLAB_OFFLINE__ = ${config};</script>
</head>
<body>
<div id="root"></div>
<noscript>Для роботи сторінки потрібно увімкнути JavaScript.</noscript>
<script src="assets/images.js"></script>
<script src="assets/app.js"></script>
</body>
</html>
`,
  );

  dir.file(
    "ЯК ВІДКРИТИ.txt",
    [
      `PhysLabs — ${title}`,
      "",
      "1. Розпакуйте архів (правою кнопкою → «Видобути все» / «Розпакувати»).",
      "2. Відкрийте файл index.html у браузері (Chrome, Edge, Firefox, Safari).",
      "3. Заповніть роботу й натисніть «Скачати PDF». Готовий PDF надішліть учителю.",
      "",
      "Сама сторінка працює без інтернету. Інтернет потрібен лише для відео,",
      "онлайн-симуляцій (PhET тощо) та гарних шрифтів.",
      "Не переносьте index.html окремо від папки assets.",
      graph !== "auto"
        ? `\nРежим графіка: ${graph === "manual" ? "учень будує графік на сторінці" : "фото графіка з аркуша"}.`
        : "",
    ].join("\r\n"),
  );

  onProgress?.("Пакуємо архів…");
  const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${folder}${graph !== "auto" ? `-${graph}` : ""}${oop ? `-oop${oop}` : ""}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
