/**
 * Після офлайн-збірки (vite.offline.config.ts) складає dist/offline/manifest.json:
 * для кожної роботи — список картинок, які їй потрібні. Кнопка «Скачати архів»
 * у списку робіт бере звідси, які файли покласти в zip.
 *
 * Залежності шукаються статично: від файлу src/labs/<файл>.tsx рекурсивно
 * по всіх локальних імпортах (@/… та ./…), збираючи імпорти картинок.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join, resolve, basename, extname } from "node:path";

const root = resolve(dirname(new URL(import.meta.url).pathname), "..");
const src = join(root, "src");
const outDir = join(root, "dist/offline");
const assetsDir = join(outDir, "assets");
const IMAGE_RE = /\.(png|jpe?g|gif|svg|webp|avif)$/i;
const EXTS = ["", ".tsx", ".ts", ".jsx", ".js", "/index.tsx", "/index.ts"];

function resolveImport(spec, fromFile) {
  let base;
  if (spec.startsWith("@/")) base = join(src, spec.slice(2));
  else if (spec.startsWith(".")) base = resolve(dirname(fromFile), spec);
  else return null; // пакет з node_modules
  for (const ext of EXTS) {
    const p = base + ext;
    if (existsSync(p) && !readdirSafe(p)) return p;
  }
  return null;
}
function readdirSafe(p) {
  try {
    readdirSync(p);
    return true;
  } catch {
    return false;
  }
}

const importRe = /(?:import|export)\s[^'"]*?from\s*["']([^"']+)["']|import\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;

function collectImages(entry) {
  const seen = new Set();
  const images = new Set();
  const stack = [entry];
  while (stack.length) {
    const file = stack.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    const code = readFileSync(file, "utf8");
    for (const m of code.matchAll(importRe)) {
      const spec = (m[1] ?? m[2] ?? m[3]).replace(/\?.*$/, "");
      if (IMAGE_RE.test(spec)) {
        const p = spec.startsWith("@/") ? join(src, spec.slice(2)) : resolve(dirname(file), spec);
        images.add(basename(p));
        continue;
      }
      // реєстр підтягує всі роботи — його не обходимо
      if (/labs\/registry/.test(spec)) continue;
      const next = resolveImport(spec, file);
      if (next) stack.push(next);
    }
  }
  return [...images];
}

const built = new Set(readdirSync(assetsDir));
const labsDir = join(src, "labs");
const labs = {};
let missing = 0;

for (const f of readdirSync(labsDir)) {
  if (extname(f) !== ".tsx") continue;
  const file = join(labsDir, f);
  const code = readFileSync(file, "utf8");
  const slug = code.match(/\n\s*slug:\s*["']([^"']+)["']/)?.[1];
  if (!slug || !/\bContent\b/.test(code)) continue;
  const images = collectImages(file)
    .map((name) => {
      if (built.has(name)) return `assets/${name}`;
      missing++;
      return null; // картинка вбудована в app.js (дуже мала) або не використана
    })
    .filter(Boolean);
  labs[slug] = { images };
}

const manifest = {
  builtAt: new Date().toISOString(),
  common: ["assets/app.js", "assets/app.css"],
  labs,
};
writeFileSync(join(outDir, "manifest.json"), JSON.stringify(manifest, null, 1));
console.log(
  `offline manifest: ${Object.keys(labs).length} робіт, картинок не знайдено у збірці: ${missing}`,
);
