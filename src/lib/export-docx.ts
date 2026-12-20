/**
 * Бланк роботи у форматі DOCX — для друку й заповнення від руки.
 *
 * Файл будується прямо в браузері з уже відображеної сторінки роботи
 * (main[data-lab-content]), тож працює для будь-якої роботи без окремої
 * розмітки:
 *   - поля вводу в тексті      → підкреслений проміжок «______»;
 *   - текстові відповіді        → рядки для письма;
 *   - таблиці                   → ті самі таблиці з порожніми клітинками;
 *   - формули, рисунки          → картинки;
 *   - <GraphTask>               → порожня «міліметрівка» з підписаними осями;
 *   - <ImageCanvas> (фото)      → пропускається (розділ лише з фото — теж);
 *   - iframe (симуляції, відео) → покликання;
 *   - інтерактивні моделі       → знімок моделі з приміткою.
 * Підказки, критерії, кнопки, поля учня (замінюються рядком «Клас / ПІБ»)
 * пропускаються. Позначки в розмітці: data-docx-skip, data-docx="graph|photo".
 *
 * Верстка під друк: бланк займає рівно 2 або 4 сторінки A4 (для
 * двобічного друку). Висота вмісту оцінюється наближено, а вільне місце
 * розподіляється між рядками для письма та «міліметрівкою». Якщо вміст не влазить у 4 сторінки — бланк ущільнюється.
 */
import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
  type ParagraphChild,
} from "docx";
import html2canvas from "html2canvas-pro";
import type { LabDefinition } from "@/labs/types";

/* ================================================================== */
/*  Розміри сторінки (twips: 1 см ≈ 567, 1 px@96dpi = 15)              */
/* ================================================================== */

const PAGE_H = 16838;
const PAGE_W = 11906;
const M_TOP = 850;
const M_BOTTOM = 850;
const M_LEFT = 1134;
const M_RIGHT = 850;
const USABLE_H = PAGE_H - M_TOP - M_BOTTOM;
const USABLE_W = PAGE_W - M_LEFT - M_RIGHT;
const SAFETY = 1.08; // запас на розбіжності з реальною версткою Word
const FONT = "Times New Roman";
const PX = 15; // twips у пікселі

type Style = {
  size: number; // півпункти
  line: number; // twips висоти рядка тексту
  after: number; // відступ після абзацу
  figMaxW: number; // макс. ширина рисунка, px
  writeLine: number; // висота рядка для письма, twips
};

const NORMAL: Style = { size: 24, line: 330, after: 80, figMaxW: 340, writeLine: 440 };
const COMPACT: Style = { size: 22, line: 290, after: 50, figMaxW: 250, writeLine: 400 };

/* ================================================================== */
/*  Проміжне подання бланка                                            */
/* ================================================================== */

type Img = { data: Uint8Array; w: number; h: number };

type Inline =
  | { t: "text"; text: string; b?: boolean; i?: boolean; sub?: boolean; sup?: boolean }
  | { t: "blank" }
  | { t: "br" }
  | { t: "img"; img: Img };

type Cell = { runs: Inline[]; blank: boolean; rowSpan: number; colSpan: number };

type Item =
  | { k: "title"; text: string; size: number; italic?: boolean }
  | { k: "fields" }
  | { k: "heading"; text: string }
  | { k: "para"; runs: Inline[]; center?: boolean; prefix?: string; small?: boolean }
  | { k: "image"; img: Img; figure: boolean }
  | { k: "table"; rows: { head: boolean; cells: Cell[] }[] }
  | { k: "lines"; n: number; extra: number }
  | { k: "graph"; xLabel: string; yLabel: string; extra: number }
  | { k: "photo"; label: string; extra: number }
  | { k: "grade" };

/* ================================================================== */
/*  Один знімок сторінки, з якого вирізаються формули й моделі         */
/*  (окремий html2canvas на кожну формулу — надто повільно)            */
/* ================================================================== */

class Atlas {
  private canvas: HTMLCanvasElement | null = null;
  private scale = 2;
  /** Положення позначених елементів саме в тій копії сторінки, яку знято */
  private rects = new Map<string, { x: number; y: number; w: number; h: number }>();

  /**
   * Знімає сторінку один раз. Копія, яку малює html2canvas, може верстатися
   * трохи інакше за живу сторінку (шрифти, картинки), тому координати для
   * вирізання формул і малюнків беремо з самої копії: перед зйомкою елементи
   * позначаються data-docx-cap, а в onclone міряються їхні положення.
   */
  async capture(root: Element) {
    const targets = Array.from(
      root.querySelectorAll(".katex, .katex-html, .katex-display, .formula-box, svg, canvas"),
    );
    targets.forEach((el, i) => {
      el.setAttribute("data-docx-cap", String(i));
      targetsIndex.set(el, String(i));
    });

    const body = document.body;
    const w = Math.max(document.documentElement.scrollWidth, body.scrollWidth);
    const h = Math.max(document.documentElement.scrollHeight, body.scrollHeight);
    this.scale = Math.max(1, Math.min(2.5, Math.sqrt(30_000_000 / (w * h)), 30000 / h));
    const prevX = window.scrollX;
    const prevY = window.scrollY;
    window.scrollTo(0, 0);
    try {
      this.canvas = await html2canvas(body, {
        scale: this.scale,
        backgroundColor: "#ffffff",
        logging: false,
        useCORS: true,
        ignoreElements: (el) => el.tagName === "IFRAME",
        onclone: (clonedDoc) => {
          const win = clonedDoc.defaultView;
          const sx = win?.scrollX ?? 0;
          const sy = win?.scrollY ?? 0;
          clonedDoc.querySelectorAll<HTMLElement>("[data-docx-cap]").forEach((el) => {
            const r = tightRect(el);
            this.rects.set(el.dataset.docxCap!, { x: r.left + sx, y: r.top + sy, w: r.width, h: r.height });
          });
        },
      });
    } finally {
      targets.forEach((el) => el.removeAttribute("data-docx-cap"));
      window.scrollTo(prevX, prevY);
    }
  }

  async crop(el: Element): Promise<Img | null> {
    if (!this.canvas) return null;
    const idx = targetsIndex.get(el);
    let r = idx !== undefined ? this.rects.get(idx) : undefined;
    if (!r) {
      // запасний шлях: координати живої сторінки
      const live = tightRect(el);
      r = { x: live.left + window.scrollX, y: live.top + window.scrollY, w: live.width, h: live.height };
    }
    if (r.w < 2 || r.h < 2) return null;
    const pad = 2;
    const x = Math.max(0, (r.x - pad) * this.scale);
    const y = Math.max(0, (r.y - pad) * this.scale);
    const cw = Math.ceil((r.w + pad * 2) * this.scale);
    const ch = Math.ceil((r.h + pad * 2) * this.scale);
    const c = document.createElement("canvas");
    c.width = cw;
    c.height = ch;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, cw, ch);
    g.drawImage(this.canvas, x, y, cw, ch, 0, 0, cw, ch);
    return { data: await toPng(c), w: r.w + pad * 2, h: r.h + pad * 2 };
  }
}

/**
 * Межі елемента. Для формул KaTeX — щільна рамка навколо самих символів
 * (об'єднання найглибших елементів): блоки формули розтягнуті на всю ширину
 * рядка, і вирізана картинка інакше виходила б вузькою смугою.
 */
function tightRect(el: Element): { left: number; top: number; width: number; height: number } {
  const own = el.getBoundingClientRect();
  if (!el.matches(".katex, .katex-html, .katex-display, .formula-box")) return own;
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
  el.querySelectorAll(".katex-html *").forEach((n) => {
    if (n.children.length) return;
    const q = n.getBoundingClientRect();
    if (q.width === 0 || q.height === 0) return;
    l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom);
  });
  if (!Number.isFinite(l)) return own;
  return { left: l, top: Math.min(t, own.top + own.height), width: r - l, height: b - t };
}

/** Номери позначених елементів (живий DOM → індекс у копії) */
const targetsIndex = new WeakMap<Element, string>();

async function toPng(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
  if (!blob) throw new Error("toBlob");
  return new Uint8Array(await blob.arrayBuffer());
}

/** Довантажує всі картинки сторінки (lazy інакше не завантажиться ніколи) */
async function loadAllImages(root: ParentNode) {
  const imgs = Array.from(root.querySelectorAll("img"));
  await Promise.all(
    imgs.map((img) => {
      if (img.loading === "lazy") img.loading = "eager";
      if (img.complete && img.naturalWidth) return undefined;
      return Promise.race([
        new Promise<void>((r) => {
          img.addEventListener("load", () => r(), { once: true });
          img.addEventListener("error", () => r(), { once: true });
        }),
        new Promise<void>((r) => setTimeout(r, 6000)),
      ]);
    }),
  );
}

async function imgElement(img: HTMLImageElement): Promise<Img | null> {
  try {
    if (!img.complete || !img.naturalWidth) {
      await Promise.race([img.decode().catch(() => undefined), new Promise((r) => setTimeout(r, 3000))]);
    }
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) return null;
    const c = document.createElement("canvas");
    const k = Math.min(1, 1600 / Math.max(w, h));
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    const shown = img.getBoundingClientRect().width || w;
    const dispW = Math.max(40, Math.min(shown, w));
    return { data: await toPng(c), w: dispW, h: (dispW * h) / w };
  } catch {
    return null;
  }
}

/* ================================================================== */
/*  Обхід сторінки → Item[]                                            */
/* ================================================================== */

const SKIP = [
  "[data-docx-skip]",
  "[data-html2canvas-ignore]",
  ".pdf-hide",
  ".katex-mathml",
  ".sr-only",
  "[aria-hidden='true']",
  "button:not([role='radio']):not([data-docx-keep])",
  "select",
  "script",
  "style",
  "noscript",
].join(",");

const skip = (el: Element) => el.matches(SKIP);

const BLOCK_TAGS = ["TABLE", "UL", "OL", "LI", "P", "H1", "H2", "H3", "H4", "SECTION", "TEXTAREA", "IFRAME", "FIGURE", "CANVAS", "svg"];

function isBlock(el: Element): boolean {
  // квадратик варіанта відповіді (ООП, тест) — частина рядка, а не окремий абзац
  // (і текст варіанта в кнопці-радіо: flex робить span «блоком», а це один рядок)
  if (el.hasAttribute("data-docx-box") || el.parentElement?.getAttribute("role") === "radio") return false;
  if (el.tagName === "IMG") {
    const im = el as HTMLImageElement;
    return !(getComputedStyle(im).display.startsWith("inline") && im.getBoundingClientRect().height < 40);
  }
  if (BLOCK_TAGS.includes(el.tagName)) return true;
  if (el.classList.contains("formula-box") || el.hasAttribute("data-docx")) return true;
  const d = getComputedStyle(el).display;
  return ["block", "flex", "grid", "list-item", "table", "flow-root"].includes(d);
}

/** Розділ, у якому, крім заголовка, лише блок для фото — у DOCX не потрібен */
function isPhotoOnlySection(section: HTMLElement): boolean {
  if (!section.querySelector('[data-docx="photo"]')) return false;
  const clone = section.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('h2, [data-docx="photo"], ' + SKIP).forEach((n) => n.remove());
  return !(clone.textContent ?? "").trim() && !clone.querySelector("input, textarea, img, table, .formula-box");
}

/** Елементи, які в бланк не потрапляють (і не мають впливати на розпізнавання) */
function inSkipZone(node: Element, root: Element): boolean {
  for (let p: Element | null = node; p && p !== root.parentElement; p = p.parentElement) {
    if (p.matches("[data-docx-skip], [data-html2canvas-ignore], .pdf-hide, [aria-hidden='true']")) return true;
  }
  return false;
}

/** Помітні (не в підказках, критеріях тощо) нащадки елемента за селектором */
function visibleAll(el: Element, sel: string): Element[] {
  return Array.from(el.querySelectorAll(sel)).filter((n) => !inSkipZone(n, el));
}

/** Великі малюнки (svg/canvas поза кнопками) — від 120×80 px */
function bigGraphics(el: Element): Element[] {
  return visibleAll(el, "svg, canvas").filter((g) => {
    if (g.closest("button")) return false; // іконки на кнопках
    const r = g.getBoundingClientRect();
    return r.width >= 120 && r.height >= 80;
  });
}

/**
 * Інтерактивна модель (лабораторний стіл, прилад): блок з кнопками й великим
 * малюнком, без заголовків, таблиць, полів, формул і довгих абзаців.
 * Кнопки підказок і критеріїв не враховуються — інакше цілий розділ
 * «Опрацювання результатів» з підказкою вважався б моделлю і зникав з бланка.
 */
function looksLikeModel(el: Element): boolean {
  if (el.classList.contains("lab-section")) return false;
  if (visibleAll(el, "button, input[type='range'], select").length === 0) return false;
  if (bigGraphics(el).length === 0) return false;
  if (visibleAll(el, "h2, h3, table, textarea, .lab-cell, .formula-box, [data-docx]").length) return false;
  const longText = visibleAll(el, "p, li").some((p) => (p.textContent ?? "").trim().length > 120);
  return !longText;
}

/** Найбільший малюнок моделі */
function mainGraphic(el: Element): Element | null {
  let best: Element | null = null;
  let area = 0;
  for (const g of bigGraphics(el)) {
    const r = g.getBoundingClientRect();
    if (r.width * r.height > area) {
      area = r.width * r.height;
      best = g;
    }
  }
  return best;
}

class Collector {
  items: Item[] = [];
  constructor(private atlas: Atlas) {}

  async inline(node: Node, f: { b?: boolean; i?: boolean; sub?: boolean; sup?: boolean } = {}): Promise<Inline[]> {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = (node.textContent ?? "").replace(/\s+/g, " ");
      return text ? [{ t: "text", text, ...f }] : [];
    }
    if (!(node instanceof Element) || skip(node)) return [];
    const tag = node.tagName;
    if (tag === "BR") return [{ t: "br" }];
    // ООП: квадратик варіанта відповіді / пропуск для слова
    if (node.hasAttribute("data-docx-box")) return [{ t: "text", text: "☐ " }];
    if (node.hasAttribute("data-docx-blank")) return [{ t: "blank" }];
    if (tag === "INPUT") {
      const type = (node as HTMLInputElement).type;
      return ["checkbox", "radio", "range", "file", "button", "submit"].includes(type) ? [] : [{ t: "blank" }];
    }
    if (tag === "IMG") {
      const img = await imgElement(node as HTMLImageElement);
      return img ? [{ t: "img", img }] : [];
    }
    if (node.classList.contains("katex")) {
      const img = await this.atlas.crop(node.querySelector(".katex-html") ?? node);
      // Запасний шлях — лише видимий текст формули (без прихованої розмітки MathML/LaTeX)
      const visible = (node.querySelector(".katex-html")?.textContent ?? "").replace(/\s+/g, " ").trim();
      return img ? [{ t: "img", img }] : visible ? [{ t: "text", text: visible }] : [];
    }
    if (tag === "svg" || tag === "CANVAS") return [];
    const next = {
      b: f.b || tag === "B" || tag === "STRONG",
      i: f.i || tag === "I" || tag === "EM",
      sub: f.sub || tag === "SUB",
      sup: f.sup || tag === "SUP",
    };
    const out: Inline[] = [];
    for (const ch of Array.from(node.childNodes)) out.push(...(await this.inline(ch, next)));
    return out;
  }

  async walk(el: Element): Promise<void> {
    if (skip(el)) return;
    const h = el as HTMLElement;
    const tag = el.tagName;
    const docx = h.dataset?.docx;

    if (h.hasAttribute?.("data-docx-bank")) {
      const words = Array.from(el.querySelectorAll("button")).map((b) => b.textContent?.trim()).filter(Boolean);
      this.items.push({ k: "para", small: true, runs: [{ t: "text", text: `Слова для вибору: ${words.join(" · ")}`, i: true }] });
      return;
    }
    if (docx === "graph") {
      this.items.push({ k: "para", runs: [{ t: "text", text: "Побудуйте графік:", i: true }], small: true });
      this.items.push({ k: "graph", xLabel: h.dataset.xLabel ?? "x", yLabel: h.dataset.yLabel ?? "y", extra: 0 });
      return;
    }
    // Фото (установки, скриншоти) у паперовому бланку не потрібні
    if (docx === "photo") return;
    if (h.classList?.contains("lab-section") && isPhotoOnlySection(h)) return;
    if (h.classList?.contains("formula-box")) {
      // лише сама формула, без порожніх полів рядка по боках
      // .katex у формулі окремим рядком — на всю ширину; сама формула — .katex-html
      const img = await this.atlas.crop(h.querySelector(".katex-display .katex-html") ?? h.querySelector(".katex-html") ?? h);
      if (img) this.items.push({ k: "image", img, figure: false });
      return;
    }
    if (tag === "TABLE") {
      const rows: { head: boolean; cells: Cell[] }[] = [];
      for (const tr of Array.from((el as HTMLTableElement).rows)) {
        const cells: Cell[] = [];
        for (const td of Array.from(tr.cells)) {
          const blank = !!td.querySelector("input, textarea") && !td.textContent?.trim();
          cells.push({ runs: blank ? [] : await this.inline(td), blank, rowSpan: td.rowSpan || 1, colSpan: td.colSpan || 1 });
        }
        rows.push({ head: tr.parentElement?.tagName === "THEAD" || tr.cells[0]?.tagName === "TH", cells });
      }
      this.items.push({ k: "table", rows });
      return;
    }
    if (tag === "TEXTAREA") {
      const rows = (el as HTMLTextAreaElement).rows || 3;
      this.items.push({ k: "lines", n: Math.max(2, Math.min(5, Math.round(rows * 0.6))), extra: 0 });
      return;
    }
    if (tag === "IFRAME") {
      this.items.push({ k: "para", small: true, runs: [{ t: "text", text: `Онлайн-ресурс: ${(el as HTMLIFrameElement).src}`, i: true }] });
      return;
    }
    if (tag === "IMG") {
      const img = await imgElement(el as HTMLImageElement);
      if (img) this.items.push({ k: "image", img, figure: true });
      return;
    }
    const model = looksLikeModel(el);
    if ((tag === "CANVAS" || tag === "svg") && !model) {
      // дрібні іконки та іконки на кнопках у бланк не беремо
      const r = el.getBoundingClientRect();
      if (el.closest("button") || r.width < 40 || r.height < 40) return;
    }
    if (tag === "CANVAS" || tag === "svg" || model) {
      const target = model ? mainGraphic(el) : el;
      const img = target ? await this.atlas.crop(target) : null;
      if (img) this.items.push({ k: "image", img, figure: true });
      if (model)
        this.items.push({ k: "para", center: true, small: true, runs: [{ t: "text", text: "(Інтерактивна модель — в онлайн-версії роботи.)", i: true }] });
      return;
    }
    if (tag === "H1" || tag === "H2" || tag === "H3") {
      // без тексту кнопок у заголовку (наприклад, «Прочитати» в ООП-варіанті)
      const clone = el.cloneNode(true) as Element;
      clone.querySelectorAll(SKIP).forEach((n) => n.remove());
      this.items.push({ k: "heading", text: (clone.textContent ?? "").replace(/\s+/g, " ").trim() });
      return;
    }
    if (tag === "UL" || tag === "OL") {
      let i = 0;
      for (const li of Array.from(el.children)) {
        if (li.tagName !== "LI" || skip(li)) continue;
        i++;
        const inlineKids: Node[] = [];
        const blockKids: Element[] = [];
        for (const ch of Array.from(li.childNodes)) {
          if (ch instanceof Element && isBlock(ch)) blockKids.push(ch);
          else inlineKids.push(ch);
        }
        const runs: Inline[] = [];
        for (const n of inlineKids) runs.push(...(await this.inline(n)));
        this.items.push({ k: "para", prefix: tag === "OL" ? `${i}) ` : "• ", runs });
        for (const b of blockKids) await this.walk(b);
      }
      return;
    }

    // Контейнер: рядкові вузли → абзац, блоки — рекурсивно
    let buffer: ChildNode[] = [];
    const center = getComputedStyle(el).textAlign === "center";
    const flush = async () => {
      if (!buffer.length) return;
      const meaningful = buffer.some(
        (n) =>
          (n.textContent ?? "").trim() ||
          (n instanceof Element && (n.matches("input, img, .katex") || n.querySelector("input, img, .katex"))),
      );
      const runs: Inline[] = [];
      if (meaningful) for (const n of buffer) runs.push(...(await this.inline(n)));
      buffer = [];
      if (runs.length) this.items.push({ k: "para", runs, center });
    };
    for (const ch of Array.from(el.childNodes)) {
      if (ch instanceof Element && isBlock(ch)) {
        await flush();
        await this.walk(ch);
      } else if (!(ch.nodeType === Node.TEXT_NODE && !(ch.textContent ?? "").trim() && !buffer.length)) {
        buffer.push(ch);
      }
    }
    await flush();
  }
}

/* ================================================================== */
/*  Оцінка висоти та розподіл вільного місця                           */
/* ================================================================== */

function imgSize(img: Img, figure: boolean, s: Style) {
  const limit = Math.min(USABLE_W / PX, figure ? s.figMaxW : 560);
  const scale = figure ? 1 : s === COMPACT ? 0.8 : 0.9;
  let w = img.w * scale;
  let h = img.h * scale;
  if (w > limit) {
    h = (h * limit) / w;
    w = limit;
  }
  return { width: Math.round(w), height: Math.round(h) };
}

function runsChars(runs: Inline[]): number {
  return runs.reduce(
    (n, r) => n + (r.t === "text" ? r.text.length : r.t === "blank" ? 14 : r.t === "img" ? Math.ceil(r.img.w / 7) : 0),
    0,
  );
}

function paraHeight(runs: Inline[], s: Style, widthTw = USABLE_W): number {
  const charW = s.size * 5.1; // ≈ середня ширина літери Times, twips
  const perLine = Math.max(6, Math.floor(widthTw / charW));
  const brs = runs.filter((r) => r.t === "br").length;
  const lines = Math.max(1, Math.ceil(runsChars(runs) / perLine)) + brs;
  const tallImg = Math.max(0, ...runs.map((r) => (r.t === "img" ? r.img.h * 0.9 * PX : 0)));
  return lines * s.line + Math.max(0, tallImg - s.line) + s.after;
}

const GRAPH_MIN = 3600; // ≈ 6,3 см
const GRAPH_MAX = 7800; // ≈ 13,8 см
const PHOTO_MIN = 2000;
const PHOTO_MAX = 5200;

function itemHeight(it: Item, s: Style): number {
  switch (it.k) {
    case "title":
      return (it.size / 24) * s.line + 60;
    case "fields":
      return s.line + 320;
    case "heading":
      return s.line * 1.2 + 230;
    case "para":
      return paraHeight(it.runs, s) * (it.small ? 0.92 : 1);
    case "image":
      return imgSize(it.img, it.figure, s).height * PX + s.after + 60;
    case "table": {
      const cols = Math.max(1, ...it.rows.map((r) => r.cells.reduce((n, c) => n + c.colSpan, 0)));
      const colW = USABLE_W / cols;
      const small = { ...s, size: s.size - 2 };
      return (
        it.rows.reduce(
          (sum, r) =>
            sum +
            Math.max(
              r.cells.some((c) => c.blank) ? 520 : 0,
              ...r.cells.map((c) => paraHeight(c.runs, small, colW * c.colSpan - 120) - s.after + 80),
            ),
          0,
        ) +
        s.after +
        140
      );
    }
    case "lines":
      return (it.n + it.extra) * s.writeLine + 80;
    case "graph":
      return GRAPH_MIN + it.extra + s.line;
    case "photo":
      return PHOTO_MIN + it.extra + s.line + 160;
    case "grade":
      return s.line + 400;
  }
}

type Elastic = Extract<Item, { k: "lines" | "graph" | "photo" }>;
const PAGE = USABLE_H / SAFETY;

/**
 * Імітація розбиття на сторінки: абзаци й рядки для письма переносяться
 * частинами, рисунки, графік, рамки та невеликі таблиці — цілком (якщо не
 * влазять, лишають на сторінці порожнє місце). Заголовок не лишається
 * сам унизу сторінки.
 */
function simulate(items: Item[], s: Style) {
  let page = 0;
  let y = 0;
  const pageOf: number[] = [];
  const leftover: number[] = [];
  const newPage = () => {
    leftover[page] = Math.max(0, PAGE - y);
    page++;
    y = 0;
  };
  items.forEach((it, i) => {
    const h = itemHeight(it, s);
    const breakable = it.k === "para" || it.k === "lines" || (it.k === "table" && h > PAGE * 0.45);
    if (it.k === "heading" && items[i + 1]) {
      const next = Math.min(itemHeight(items[i + 1], s), PAGE * 0.2);
      if (y > 0 && y + h + next > PAGE) newPage();
    }
    if (!breakable && y > 0 && y + h > PAGE) newPage();
    y += h;
    while (y > PAGE) {
      leftover[page] = 0;
      page++;
      y -= PAGE;
    }
    pageOf[i] = page;
  });
  leftover[page] = Math.max(0, PAGE - y);
  return { pages: page + 1, pageOf, leftover };
}

function grow(e: Elastic, by: number, s: Style): number {
  if (e.k === "lines") {
    const n = Math.min(Math.floor(by / s.writeLine), 14 - e.n - e.extra);
    if (n <= 0) return 0;
    e.extra += n;
    return n * s.writeLine;
  }
  const max = e.k === "graph" ? GRAPH_MAX - GRAPH_MIN : PHOTO_MAX - PHOTO_MIN;
  const add = Math.min(by, max - e.extra);
  if (add < 200) return 0;
  e.extra += add;
  return add;
}

/** Обирає 2/4/… сторінки і роздає вільне місце «еластичним» елементам */
function layout(items: Item[]): { style: Style; pages: number } {
  let style = NORMAL;
  if (simulate(items, style).pages > 4) style = COMPACT;
  const target = Math.max(2, Math.ceil(simulate(items, style).pages / 2) * 2);
  const elastic = items.filter((i): i is Elastic => i.k === "lines" || i.k === "graph" || i.k === "photo");

  // 1) Графіки — якомога більші, поки бланк не перевищує цільову кількість сторінок
  for (const g of elastic) {
    if (g.k !== "graph") continue;
    for (const frac of [1, 0.66, 0.33]) {
      g.extra = (GRAPH_MAX - GRAPH_MIN) * frac;
      if (simulate(items, style).pages <= target) break;
      g.extra = 0;
    }
  }

  // 2) Порожнє місце внизу кожної сторінки → останньому «еластичному»
  //    елементу на цій сторінці (рядки, рамка, графік)
  for (let iter = 0; iter < 80; iter++) {
    const sim = simulate(items, style);
    let changed = false;
    for (let p = 0; p < sim.pages && !changed; p++) {
      const gap = sim.leftover[p] ?? 0;
      if (gap < style.writeLine) continue;
      const onPage = elastic.filter((e) => sim.pageOf[items.indexOf(e)] === p).reverse();
      for (const e of onPage) {
        if (grow(e, gap - 60, style) > 0) {
          changed = true;
          break;
        }
      }
    }
    if (!changed) break;
  }

  // 3) Рядки «Додаткові записи» — щоб бланк займав рівно target сторінок
  const sim = simulate(items, style);
  const remaining = (sim.leftover[sim.pages - 1] ?? 0) + (target - sim.pages) * PAGE;
  const n = Math.floor((remaining - style.line * 3) / style.writeLine);
  if (n >= 2) {
    const gradeIdx = items.findIndex((i) => i.k === "grade");
    items.splice(
      gradeIdx,
      0,
      { k: "para", runs: [{ t: "text", text: "Додаткові записи, розрахунки:", i: true }], small: true },
      { k: "lines", n, extra: 0 },
    );
  }
  return { style, pages: target };
}

/* ================================================================== */
/*  Item[] → docx                                                      */
/* ================================================================== */

async function graphPaper(xl: string, yl: string, heightTw: number): Promise<Img> {
  const wPx = Math.round(USABLE_W / PX) - 20;
  const hPx = Math.round(heightTw / PX);
  const k = 2;
  const W = wPx * k;
  const H = hPx * k;
  const P = { l: 48 * k, r: 8 * k, t: 12 * k, b: 30 * k };
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, W, H);
  const pw = W - P.l - P.r;
  const ph = H - P.t - P.b;
  const mm = (96 / 25.4) * k; // 1 мм на папері (зображення вставляється 1:1 при 96 dpi)
  const lines = (len: number, draw: (pos: number) => void) => {
    for (let i = 0, pos = 0; pos <= len + 0.1; i++, pos = i * mm) {
      g.strokeStyle = i % 10 === 0 ? "#d9773a" : i % 5 === 0 ? "#eba57a" : "#f8d9c6";
      g.lineWidth = i % 10 === 0 ? 1.4 : 0.7;
      g.beginPath();
      draw(pos);
      g.stroke();
    }
  };
  lines(pw, (x) => {
    g.moveTo(P.l + x, P.t);
    g.lineTo(P.l + x, P.t + ph);
  });
  lines(ph, (y) => {
    g.moveTo(P.l, P.t + ph - y);
    g.lineTo(P.l + pw, P.t + ph - y);
  });
  g.strokeStyle = "#111";
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(P.l, P.t - 8);
  g.lineTo(P.l, P.t + ph);
  g.lineTo(P.l + pw + 6, P.t + ph);
  g.stroke();
  g.fillStyle = "#111";
  g.font = `600 ${11 * k}px "Times New Roman", serif`;
  g.textAlign = "right";
  g.fillText(xl, P.l + pw, H - 8 * k);
  g.save();
  g.translate(14 * k, P.t);
  g.rotate(-Math.PI / 2);
  g.fillText(yl, 0, 0);
  g.restore();
  return { data: await toPng(c), w: wPx, h: hPx };
}

function textRuns(runs: Inline[], s: Style, small = false): ParagraphChild[] {
  const size = small ? s.size - 2 : s.size;
  return runs.map((r) => {
    if (r.t === "br") return new TextRun({ break: 1 });
    if (r.t === "blank") return new TextRun({ text: "\u00A0".repeat(16), underline: {}, font: FONT, size });
    if (r.t === "img") {
      const scale = s === COMPACT ? 0.8 : 0.9;
      const w = Math.min(r.img.w * scale, 560);
      return new ImageRun({
        type: "png",
        data: r.img.data,
        transformation: { width: Math.round(w), height: Math.round((w * r.img.h) / r.img.w) },
      });
    }
    return new TextRun({ text: r.text, bold: r.b, italics: r.i, subScript: r.sub, superScript: r.sup, font: FONT, size });
  });
}

function underlineRun(n: number, s: Style) {
  return new TextRun({ text: "\u00A0".repeat(n), underline: {}, font: FONT, size: s.size });
}

async function render(items: Item[], s: Style): Promise<(Paragraph | Table)[]> {
  const out: (Paragraph | Table)[] = [];
  const P = (
    children: ParagraphChild[],
    o: { center?: boolean; after?: number; before?: number; indent?: boolean } = {},
  ) =>
    new Paragraph({
      children,
      alignment: o.center ? AlignmentType.CENTER : AlignmentType.LEFT,
      // «не менше»: картинки-формули в рядку не обрізаються
      spacing: { after: o.after ?? s.after, before: o.before ?? 0, line: s.line, lineRule: "atLeast" },
      indent: o.indent ? { left: 340, hanging: 280 } : undefined,
    });

  for (const it of items) {
    switch (it.k) {
      case "title":
        out.push(
          P([new TextRun({ text: it.text, bold: !it.italic, italics: it.italic, font: FONT, size: it.size })], {
            center: true,
            after: 40,
          }),
        );
        break;
      case "fields":
        out.push(
          P(
            [
              new TextRun({ text: "Клас: ", bold: true, font: FONT, size: s.size }),
              underlineRun(10, s),
              new TextRun({ text: "   Прізвище, ім'я: ", bold: true, font: FONT, size: s.size }),
              underlineRun(40, s),
              new TextRun({ text: "   Дата: ", bold: true, font: FONT, size: s.size }),
              underlineRun(12, s),
            ],
            { before: 160, after: 160 },
          ),
        );
        break;
      case "heading":
        out.push(
          new Paragraph({
            keepNext: true,
            spacing: { before: 160, after: 60 },
            border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "BBBBBB", space: 1 } },
            children: [new TextRun({ text: it.text, bold: true, font: FONT, size: s.size + 2 })],
          }),
        );
        break;
      case "para":
        out.push(
          P(
            [...(it.prefix ? [new TextRun({ text: it.prefix, font: FONT, size: s.size })] : []), ...textRuns(it.runs, s, it.small)],
            { center: it.center, indent: Boolean(it.prefix) },
          ),
        );
        break;
      case "image":
        out.push(P([new ImageRun({ type: "png", data: it.img.data, transformation: imgSize(it.img, it.figure, s) })], { center: true }));
        break;
      case "table": {
        const rows = it.rows.map(
          (r) =>
            new TableRow({
              cantSplit: true,
              height: r.cells.some((c) => c.blank) ? { value: 520, rule: "atLeast" } : undefined,
              children: r.cells.map(
                (c) =>
                  new TableCell({
                    rowSpan: c.rowSpan > 1 ? c.rowSpan : undefined,
                    columnSpan: c.colSpan > 1 ? c.colSpan : undefined,
                    verticalAlign: VerticalAlign.CENTER,
                    shading: r.head ? { type: ShadingType.CLEAR, color: "auto", fill: "EEF2F6" } : undefined,
                    margins: { top: 30, bottom: 30, left: 60, right: 60 },
                    children: [new Paragraph({ alignment: AlignmentType.CENTER, children: c.blank ? [] : textRuns(c.runs, s, true) })],
                  }),
              ),
            }),
        );
        out.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows }));
        out.push(new Paragraph({ spacing: { after: s.after }, children: [] }));
        break;
      }
      case "lines":
        for (let i = 0; i < it.n + it.extra; i++) {
          out.push(
            new Paragraph({
              spacing: { before: 0, after: 0, line: s.writeLine, lineRule: "exact" },
              border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "9A9A9A", space: 1 } },
              children: [],
            }),
          );
        }
        out.push(new Paragraph({ spacing: { after: 60 }, children: [] }));
        break;
      case "graph": {
        const img = await graphPaper(it.xLabel, it.yLabel, GRAPH_MIN + it.extra);
        out.push(P([new ImageRun({ type: "png", data: img.data, transformation: { width: img.w, height: img.h } })], { center: true }));
        break;
      }
      case "photo":
        out.push(P([new TextRun({ text: it.label, italics: true, font: FONT, size: s.size - 2 })], { after: 40 }));
        out.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                height: { value: Math.round(PHOTO_MIN + it.extra), rule: "exact" },
                children: [
                  new TableCell({
                    verticalAlign: VerticalAlign.BOTTOM,
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        children: [new TextRun({ text: "місце для рисунка або схеми ", color: "B0B0B0", font: FONT, size: s.size - 6 })],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          new Paragraph({ spacing: { after: s.after }, children: [] }),
        );
        break;
      case "grade":
        out.push(
          P(
            [
              new TextRun({ text: "Оцінка: ", bold: true, font: FONT, size: s.size }),
              underlineRun(10, s),
              new TextRun({ text: "      Підпис учителя: ", bold: true, font: FONT, size: s.size }),
              underlineRun(24, s),
            ],
            { before: 240 },
          ),
        );
        break;
    }
  }
  return out;
}

/* ================================================================== */
/*  Точка входу                                                        */
/* ================================================================== */

export async function exportLabDocx(lab: LabDefinition, variantLabel: string): Promise<{ pages: number }> {
  const root = document.querySelector("[data-lab-content]");
  if (!root) throw new Error("Сторінку роботи не знайдено");

  // Знімаємо в світлій темі, як на білому папері
  const html = document.documentElement;
  const prevTheme = html.getAttribute("data-theme");
  const hadDark = html.classList.contains("dark");
  html.setAttribute("data-theme", "light");
  html.classList.remove("dark");
  // Покроковий режим ООП: приховані кроки на час формування бланка показуємо,
  // інакше їхні формули й рисунки мають нульовий розмір і не знімаються
  const hiddenSteps = Array.from(document.querySelectorAll<HTMLElement>("[data-step-hidden]"));
  hiddenSteps.forEach((el) => el.removeAttribute("data-step-hidden"));
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  // формули, що були в прихованих кроках, підганяються під ширину після показу
  await new Promise((r) => setTimeout(r, 150));

  try {
    await loadAllImages(document);
    const atlas = new Atlas();
    await atlas.capture(root);
    const col = new Collector(atlas);

    const kicker = document.querySelector("header [data-docx-kicker]")?.textContent?.trim() ?? "";
    col.items.push({ k: "title", text: kicker, size: 20, italic: true });
    col.items.push({ k: "title", text: lab.title, size: 30 });
    if (variantLabel) col.items.push({ k: "title", text: variantLabel, size: 20, italic: true });
    col.items.push({ k: "fields" });
    for (const dd of Array.from(document.querySelectorAll<HTMLElement>("header [data-docx-meta]"))) {
      col.items.push({ k: "para", runs: [{ t: "text", text: `${dd.dataset.docxMeta}: `, b: true }, ...(await col.inline(dd))] });
    }
    await col.walk(root);
    col.items.push({ k: "grade" });

    const { style, pages } = layout(col.items);
    const children = await render(col.items, style);

    const doc = new Document({
      creator: "PhysLabs",
      title: lab.title,
      description: `Бланк для друку (${pages} с.)`,
      styles: { default: { document: { run: { font: FONT, size: style.size } } } },
      sections: [
        {
          properties: {
            page: {
              size: { width: PAGE_W, height: PAGE_H },
              margin: { top: M_TOP, bottom: M_BOTTOM, left: M_LEFT, right: M_RIGHT, header: 400, footer: 400 },
            },
          },
          children,
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    const variantShort = variantLabel.match(/Варіант (\d+)/)?.[1];
    const name = `${lab.grade} клас ЛР ${(lab.number ?? "").replace(/[^\d]/g, "")} ${lab.title}${variantShort ? ` вар ${variantShort}` : ""}`
      .replace(/[\\/:*?"<>|'’«»]/g, "")
      .replace(/\s+/g, " ")
      .slice(0, 120)
      .trim();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name}.docx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return { pages };
  } finally {
    hiddenSteps.forEach((el) => el.setAttribute("data-step-hidden", ""));
    if (prevTheme) html.setAttribute("data-theme", prevTheme);
    if (hadDark) html.classList.add("dark");
  }
}
