import { useLabOptions } from "@/components/lab/lab-options";
import { leaveSummary, leaveTechInfo, suspendLeaveTracking, useLeaveTracker } from "@/lib/leave-tracker";
import { LeaveToast } from "@/components/lab/leave-toast";
import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas-pro";
import { submitLab } from "@/lib/submit-lab";
import { Eye, Send } from "lucide-react";
import { ImageCanvas } from "./image-canvas";
import { useCurrentLab } from "./lab-shell";
import { useOopLevel } from "./oop-context";
import { NumericKeypad } from "./oop-tools";
import { OopPopup, type PopupSpec } from "./oop-popup";
import { LabSources } from "./lab-sources";
import { GradingCriteria, OopGradingCriteria } from "./grading-criteria";
import { INSTRUCTION_PATH, sitePath } from "@/lib/site";
import { applySvgSnapshots, snapshotPdfSvgs } from "@/lib/svg-snapshot";

// Полотно для перетягування фото учнями. Реекспортуємо тут, щоб лабораторні
// роботи підключали його так само, як інші елементи форми — одним імпортом
// з "@/components/lab/lab-form".
export { ImageCanvas } from "./image-canvas";

type LabFormContextValue = {
  values: Record<string, string>;
  setValue: (id: string, value: string) => void;
  registerHeader: (id: string, text: string) => void;
  /** Повідомлення про помилки для обов'язкових полів (id → текст) */
  errors: Record<string, string>;
  /** Підказки, які учень відкривав (id → назва) */
  usedHints: Record<string, string>;
  markHintUsed: (id: string, title: string) => void;
  /** Варіант ООП: поле, для якого відкрито екранну клавіатуру */
  openKeypad: (id: string) => void;
  /**
   * Варіант ООП: перевірка перед переходом на інший крок. Повертає true,
   * якщо можна йти далі; інакше показує спливаючу підказку.
   */
  guardStep: (root: Element | null, key: string, proceed: () => void) => boolean;
};

/** Обов'язкові поля шапки роботи: без них PDF не формується */
const REQUIRED_FIELDS: { id: string; message: string }[] = [
  { id: "klas", message: "Вкажіть свій клас, наприклад 9-А" },
  { id: "name", message: "Вкажіть своє прізвище та ім'я" },
];

/** Текст повідомлення, якщо не вказано клас або прізвище */
function missingMessage(stepMode: boolean): string {
  return stepMode
    ? "Вкажіть клас і прізвище на першому кроці."
    : "Вкажіть клас і прізвище вгорі сторінки.";
}

/** Порожнє значення поля: рядок, "[]" або масив із порожнім елементом (пропуск) */
function isEmptyVal(v: string | undefined): boolean {
  if (!v || !v.trim()) return true;
  try {
    const j: unknown = JSON.parse(v);
    if (Array.isArray(j)) return j.length === 0 || j.some((x) => x === "");
  } catch {
    /* звичайний текст */
  }
  return false;
}

type Missing = { ids: string[]; text: string; el: HTMLElement };

/**
 * Знаходить у root вимоги <Need>, які ще не виконані. Вимога виконана, якщо
 * всі її поля непорожні або (за потреби) у батьківському блоці є елемент `or`
 * (наприклад, додане фото замість схеми).
 */
function findMissing(root: ParentNode, values: Record<string, string>): Missing[] {
  const out: Missing[] = [];
  root.querySelectorAll<HTMLElement>("[data-need]").forEach((m) => {
    const or = m.dataset.needOr;
    if (or && m.parentElement?.querySelector(or)) return;
    const ids = (m.dataset.need ?? "").split(",").filter(Boolean);
    const empty = ids.filter((id) => isEmptyVal(values[id]));
    if (empty.length) out.push({ ids: empty, text: m.dataset.needText ?? "", el: m });
  });
  return out;
}

/** Обов'язкові поля шапки, які є в root, але ще порожні */
function hardMissing(root: ParentNode, values: Record<string, string>) {
  return REQUIRED_FIELDS.filter(
    (f) => root.querySelector(`#${f.id}`) && !values[f.id]?.trim(),
  );
}

function hardText(fields: { id: string }[]): string {
  const names = fields.map((f) => (f.id === "klas" ? "свій клас" : "прізвище та ім’я"));
  return `Впишіть ${names.join(" і ")}. Без цього не можна йти далі.`;
}

/**
 * Позначка вимоги до заповнення в розділі (для учнів з ООП): якщо поля
 * порожні, при переході далі / перед PDF спливає підказка з цим текстом.
 *   <Need ids={["l","t1","t2"]} text="Впишіть у таблицю шлях і час." />
 *   or — CSS-селектор елемента в тому ж блоці, що теж задовольняє вимогу
 *        (напр. "figure img" — додане фото).
 * Нічого не показує й не потрапляє в PDF / DOCX.
 */
export function Need({
  ids,
  text,
  or,
}: {
  ids: string[];
  text: string;
  or?: string;
}) {
  return (
    <span
      hidden
      aria-hidden
      data-docx-skip
      data-html2canvas-ignore
      data-need={ids.join(",")}
      data-need-text={text}
      data-need-or={or}
    />
  );
}

const LabFormContext = createContext<LabFormContextValue | null>(null);

const sendEnabled = true;

/** Значення довільного поля форми (для власних елементів: графік тощо) */
export function useLabField(id: string): [string, (v: string) => void] {
  const { values, setValue } = useLabForm();
  return [values[id] ?? "", (v: string) => setValue(id, v)];
}

/** Доступ до обліку підказок (див. components/lab/hint.tsx) */
export function useHints() {
  const { usedHints, markHintUsed } = useLabForm();
  return { usedHints, markHintUsed };
}

function useLabForm() {
  const ctx = useContext(LabFormContext);
  if (!ctx)
    throw new Error("Компоненти лабораторної мають бути всередині <LabForm>");
  return ctx;
}

type Status = "idle" | "sending" | "sent" | "error";

/* ------------------------------------------------------------------ */
/*  Допоміжні функції для генерації PDF (портовано з add_lab.js)      */
/* ------------------------------------------------------------------ */

// Кешуємо шрифт у пам'яті модуля, щоб не качати його повторно
// при кожному натисканні кнопки "Скачати PDF" в межах однієї сесії.
let cachedCyrillicFontBase64: string | null = null;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, Array.from(chunk));
  }
  return btoa(binary);
}

// jsPDF за замовчуванням вміє малювати текст лише шрифтом Helvetica,
// який не має кириличних гліфів. Тут підвантажуємо шрифт PT Sans
// (підтримує кирилицю) і реєструємо його в jsPDF.
async function loadCyrillicFont(pdf: jsPDF): Promise<boolean> {
  try {
    if (!cachedCyrillicFontBase64) {
      const res = await fetch(
        "https://raw.githubusercontent.com/google/fonts/main/ofl/ptsans/PT_Sans-Web-Regular.ttf",
      );
      if (!res.ok) throw new Error("Не вдалося завантажити файл шрифту");
      const buffer = await res.arrayBuffer();
      cachedCyrillicFontBase64 = arrayBufferToBase64(buffer);
    }
    pdf.addFileToVFS("PTSans-Regular.ttf", cachedCyrillicFontBase64);
    pdf.addFont("PTSans-Regular.ttf", "PTSans", "normal");
    return true;
  } catch (e) {
    console.warn(
      "Не вдалося підключити кириличний шрифт до PDF, текст технічної сторінки може бути нечитабельним:",
      e,
    );
    return false;
  }
}

function getBrowserName(): string {
  const ua = navigator.userAgent;
  let match: RegExpMatchArray | null;
  if ((match = ua.match(/Edg\/([\d.]+)/))) return `Edge ${match[1]}`;
  if ((match = ua.match(/OPR\/([\d.]+)/))) return `Opera ${match[1]}`;
  if ((match = ua.match(/Chrome\/([\d.]+)/)) && !ua.includes("Edg"))
    return `Chrome ${match[1]}`;
  if ((match = ua.match(/Firefox\/([\d.]+)/))) return `Firefox ${match[1]}`;
  if ((match = ua.match(/Version\/([\d.]+).*Safari/)))
    return `Safari ${match[1]}`;
  return "Невідомий браузер";
}

// Збирає технічні дані, доступні у браузері клієнта.
// IP-адресу браузер сам не знає — її визначає зовнішній сервіс api.ipify.org.
async function getClientTechInfo(): Promise<Record<string, string>> {
  const now = new Date();

  const info: Record<string, string> = {
    "Дата створення файлу": now.toLocaleDateString("uk-UA"),
    "Час створення файлу": now.toLocaleTimeString("uk-UA"),
    Браузер: getBrowserName(),
    "Операційна система / платформа":
      navigator.platform ||
      (navigator as unknown as { userAgentData?: { platform?: string } })
        .userAgentData?.platform ||
      "н/д",
    "Мова браузера": navigator.language || "н/д",
    "Роздільна здатність екрана": `${screen.width}×${screen.height}px`,
    "Розмір вікна браузера": `${window.innerWidth}×${window.innerHeight}px`,
    "Часовий пояс": Intl.DateTimeFormat().resolvedOptions().timeZone || "н/д",
    "IP-адреса": "не вдалося визначити",
  };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch("https://api.ipify.org?format=json", {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    const data = await res.json();
    if (data && data.ip) info["IP-адреса"] = data.ip;
  } catch (e) {
    console.warn("Не вдалося визначити IP-адресу:", e);
  }

  return info;
}

// Додає в PDF окрему сторінку з технічною інформацією (справжній текст, а не картинка)
function addTechInfoPage(
  pdf: jsPDF,
  techInfo: Record<string, string>,
  pageWidth: number,
  hasCyrillicFont: boolean,
) {
  pdf.addPage();
  pdf.setFont(hasCyrillicFont ? "PTSans" : "helvetica", "normal");

  let y = 20;
  pdf.setFontSize(13);
  pdf.setTextColor(30, 30, 30);
  pdf.text("Технічна інформація про створення документа", 10, y);
  y += 4;
  pdf.setDrawColor(200, 200, 200);
  pdf.line(10, y, pageWidth - 10, y);
  y += 10;

  pdf.setFontSize(10);
  pdf.setTextColor(70, 70, 70);
  Object.entries(techInfo).forEach(([key, value]) => {
    // довгі рядки (журнал виходів, перелік підказок) переносимо
    const lines = pdf.splitTextToSize(`${key}: ${value}`, pageWidth - 20) as string[];
    lines.forEach((line) => {
      if (y > 285) {
        pdf.addPage();
        y = 20;
      }
      pdf.text(line, 10, y);
      y += 5.5;
    });
    y += 1.5;
  });

  y += 3;
  pdf.setFontSize(8);
  pdf.setTextColor(150, 150, 150);
  pdf.text(
    "Дані зібрано автоматично на пристрої користувача під час формування файлу.",
    10,
    y,
  );
}

// Чекає, поки всі <img> на сторінці завантажаться (включно з lazy-loaded),
// інакше html2canvas може встигнути зробити знімок до появи картинки.
async function waitForImages(root: HTMLElement): Promise<void> {
  const images = Array.from(root.querySelectorAll("img"));
  await Promise.all(
    images.map((img) => {
      // Знімаємо lazy-loading, щоб браузер довантажив картинку одразу
      if (img.loading === "lazy") img.loading = "eager";
      // Для картинок з іншого домену проставляємо crossOrigin, інакше
      // навіть з useCORS:true у html2canvas вони можуть не намалюватись.
      try {
        const isCrossOrigin =
          new URL(img.src, window.location.href).origin !==
          window.location.origin;
        if (isCrossOrigin && !img.crossOrigin) {
          img.crossOrigin = "anonymous";
          // Зміна crossOrigin змушує браузер перезавантажити картинку
          const src = img.src;
          img.src = "";
          img.src = src;
        }
      } catch {
        // ігноруємо некоректні URL (наприклад, data: URI)
      }
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise<void>((resolve) => {
        img.addEventListener("load", () => resolve(), { once: true });
        img.addEventListener("error", () => resolve(), { once: true });
        // На випадок, якщо подія так і не спрацює
        setTimeout(resolve, 5000);
      });
    }),
  );
}


/**
 * html2canvas малює не живу сторінку, а її копію в прихованому iframe.
 * Файли стилів (<link rel="stylesheet" href="/assets/…css">) у копії
 * завантажуються з сервера заново. Якщо цей запит не вдався — сайт
 * оновили, поки в учня була відкрита стара вкладка (старий css-файл уже
 * видалено), мобільний інтернет «відвалився», шкільний фільтр заблокував
 * запит тощо — копія лишається без CSS, і PDF виходить без форматування.
 *
 * Щоб не залежати від мережі, переносимо в копію вже завантажені браузером
 * правила (CSSOM живої сторінки) як вбудований <style>, а відповідні
 * <link> прибираємо.
 */
async function inlineStylesheets(clonedDoc: Document) {
  const cssChunks: string[] = [];
  const inlinedHrefs = new Set<string>();

  // Відносні url(...) у вбудованому <style> рахувалися б від адреси
  // сторінки, а не CSS-файлу, — і шрифти формул «губилися» б. Робимо їх абсолютними.
  const absolutize = (css: string, base: string) =>
    css.replace(/url\((['"]?)(?!data:|https?:|blob:|\/|#)([^'")]+)\1\)/g, (_m, _q, u: string) => {
      try {
        return `url("${new URL(u, base).href}")`;
      } catch {
        return _m;
      }
    });

  for (const sheet of Array.from(document.styleSheets)) {
    const owner = sheet.ownerNode;
    if (!(owner instanceof HTMLLinkElement)) continue; // <style> копіюються самі
    const base = sheet.href ?? owner.href;
    try {
      const rules = Array.from(sheet.cssRules)
        .map((r) => r.cssText)
        .join("\n");
      cssChunks.push(absolutize(rules, base));
      inlinedHrefs.add(owner.href);
    } catch {
      // Правила недоступні (інший домен без CORS або сторінка з диска).
      // Для свого домену пробуємо прочитати файл ще раз — з кешу браузера.
      try {
        if (new URL(owner.href).origin !== window.location.origin) continue;
        const res = await fetch(owner.href, { cache: "force-cache" });
        if (!res.ok) continue;
        cssChunks.push(absolutize(await res.text(), base));
        inlinedHrefs.add(owner.href);
      } catch {
        // лишаємо <link> як є
      }
    }
  }
  if (!cssChunks.length) return;

  clonedDoc
    .querySelectorAll<HTMLLinkElement>('link[rel~="stylesheet"]')
    .forEach((link) => {
      if (inlinedHrefs.has(link.href)) link.remove();
    });

  const style = clonedDoc.createElement("style");
  style.setAttribute("data-pdf-inlined", "");
  style.textContent = cssChunks.join("\n");
  clonedDoc.head.appendChild(style);
}

/** Чекає, поки в копії сторінки довантажаться шрифти та декодуються
 *  картинки (не довше кількох секунд, щоб PDF не «зависав»). */
async function waitForClonedAssets(clonedDoc: Document): Promise<void> {
  const timeout = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));
  const fonts = clonedDoc.fonts
    ? Promise.all(
        // Явно запускаємо завантаження всіх оголошених шрифтів
        Array.from(clonedDoc.fonts).map((f) => f.load().catch(() => undefined)),
      ).then(() => clonedDoc.fonts.ready)
    : Promise.resolve();
  const images = Array.from(clonedDoc.images).map((img) =>
    img.decode ? img.decode().catch(() => undefined) : undefined,
  );
  await Promise.race([
    Promise.all([fonts, ...images]).then(() => undefined),
    timeout(5000),
  ]);
}

/* ------------------------------------------------------------------ */
/*  Заповнені поля → звичайні блоки, розумне розбиття на сторінки      */
/* ------------------------------------------------------------------ */

const TEXT_LIKE_INPUT_TYPES = new Set([
  "",
  "text",
  "number",
  "email",
  "search",
  "tel",
  "url",
]);

// Властивості, які переносимо з поля на блок, що його замінює,
// щоб у PDF вигляд клітинки/поля лишився таким самим.
const COPIED_STYLE_PROPS = [
  "boxSizing",
  "width",
  "minWidth",
  "maxWidth",
  "marginTop",
  "marginRight",
  "marginBottom",
  "marginLeft",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "borderTopStyle",
  "borderRightStyle",
  "borderBottomStyle",
  "borderLeftStyle",
  "borderTopColor",
  "borderRightColor",
  "borderBottomColor",
  "borderLeftColor",
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomLeftRadius",
  "borderBottomRightRadius",
  "backgroundColor",
  "color",
  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontStyle",
  "lineHeight",
  "letterSpacing",
  "textAlign",
] as const;

/**
 * Позначає всі <input>/<textarea> сторінки унікальним номером перед
 * знімком (копія для html2canvas успадковує атрибути). Повертає функцію,
 * що прибирає позначки.
 */
function tagPdfFields(root: HTMLElement): () => void {
  const fields = Array.from(
    root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      "input, textarea",
    ),
  );
  fields.forEach((el, i) => el.setAttribute("data-pdf-fi", String(i)));
  return () => fields.forEach((el) => el.removeAttribute("data-pdf-fi"));
}

/**
 * Замінює в переданому документі (клоні для знімку) усі текстові
 * <input> та <textarea> на <div>, у який вписано значення з живої сторінки.
 * Символи переносу рядків перетворюються на <br>, висота блоку росте
 * разом з текстом — тож нічого не ховається за межами поля.
 */
function replaceFieldsWithDivs(liveRoot: HTMLElement, clonedDoc: Document) {
  // Поля зіставляємо за позначкою data-pdf-fi (див. tagPdfFields), а не за
  // порядком: частина полів (повзунки моделі, підпис у конструкторі схеми)
  // лежить в блоках data-html2canvas-ignore і в копію не потрапляє — за
  // порядком значення з'їжджали б у чужі поля.
  const liveFields = Array.from(
    liveRoot.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      "input[data-pdf-fi], textarea[data-pdf-fi]",
    ),
  );
  const clonedByIndex = new Map<string, HTMLInputElement | HTMLTextAreaElement>();
  clonedDoc
    .querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      "input[data-pdf-fi], textarea[data-pdf-fi]",
    )
    .forEach((el) => clonedByIndex.set(el.getAttribute("data-pdf-fi") ?? "", el));
  const view = clonedDoc.defaultView;
  if (!view) return;

  liveFields.forEach((liveEl) => {
    const clonedEl = clonedByIndex.get(liveEl.getAttribute("data-pdf-fi") ?? "");
    if (!clonedEl) return;
    const isTextarea = liveEl.tagName === "TEXTAREA";
    if (
      !isTextarea &&
      !TEXT_LIKE_INPUT_TYPES.has((liveEl as HTMLInputElement).type ?? "")
    ) {
      return; // checkbox, file, range тощо — не чіпаємо
    }

    const value = liveEl.value ?? "";
    const computed = view.getComputedStyle(clonedEl);
    const originalHeight = clonedEl.getBoundingClientRect().height;

    const div = clonedDoc.createElement("div");
    COPIED_STYLE_PROPS.forEach((prop) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (div.style as any)[prop] = (computed as any)[prop];
    });
    // Поле в тексті ("R₀ = [  ] кОм") лишається в рядку, у таблиці — блоком
    const inline = computed.display === "inline-block" || computed.display === "inline";
    div.style.display = inline ? "inline-block" : "block";
    if (inline) div.style.verticalAlign = "middle";
    div.style.height = "auto";
    // Мінімальна висота = висота поля, щоб порожнє поле лишилось рамкою
    div.style.minHeight = `${originalHeight}px`;
    div.style.whiteSpace = "normal";
    div.style.overflow = "visible";
    div.style.overflowWrap = "anywhere";
    div.style.wordBreak = "break-word";
    if (!inline) div.style.verticalAlign = "top";
    // Переносимо id, щоб не плуталися стилі/селектори
    div.setAttribute("data-pdf-field", clonedEl.id || "");

    const lines = value.replace(/\r\n?/g, "\n").split("\n");
    lines.forEach((line, idx) => {
      if (idx > 0) div.appendChild(clonedDoc.createElement("br"));
      div.appendChild(clonedDoc.createTextNode(line));
    });

    clonedEl.replaceWith(div);
  });
}

/* ------------------------------------------------------------------ */
/*  Облік відкритих підказок (localStorage, 30 днів)                   */
/* ------------------------------------------------------------------ */

const HINTS_TTL_MS = 30 * 24 * 60 * 60 * 1000;

type StoredHints = Record<string, { title: string; at: number }>;

function readStoredHints(key: string): StoredHints {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const data = JSON.parse(raw) as StoredHints;
    const now = Date.now();
    const fresh: StoredHints = {};
    for (const [id, v] of Object.entries(data)) {
      if (v && typeof v.at === "number" && now - v.at < HINTS_TTL_MS) fresh[id] = v;
    }
    if (Object.keys(fresh).length !== Object.keys(data).length) {
      if (Object.keys(fresh).length) localStorage.setItem(key, JSON.stringify(fresh));
      else localStorage.removeItem(key);
    }
    return fresh;
  } catch {
    return {};
  }
}

function loadUsedHints(key: string): Record<string, string> {
  if (typeof window === "undefined") return {};
  return Object.fromEntries(
    Object.entries(readStoredHints(key)).map(([id, v]) => [id, v.title]),
  );
}

function saveUsedHint(key: string, id: string, title: string) {
  try {
    const data = readStoredHints(key);
    if (!data[id]) data[id] = { title, at: Date.now() };
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    /* приватний режим — лишається лише в пам'яті */
  }
}

/** Ширина «вікна», у якому сторінка знімається для PDF (CSS-пікселі) */
const PDF_CAPTURE_WIDTH = 960;

/** У копії для PDF вмикаємо світлу тему, хоч би яку обрав учень */
function applyPrintTheme(clonedDoc: Document) {
  const html = clonedDoc.documentElement;
  html.classList.remove("dark");
  html.setAttribute("data-theme", "light");
  html.style.colorScheme = "light";
}

/** Повторно підганяє формули під ширину (див. components/formula.tsx) */
function refitFormulas(clonedDoc: Document) {
  clonedDoc.querySelectorAll<HTMLElement>(".formula-box").forEach((box) => {
    const inner = box.firstElementChild as HTMLElement | null;
    if (!inner) return;
    inner.style.fontSize = "";
    const available = box.clientWidth;
    const needed = inner.scrollWidth;
    if (needed > available && available > 0) {
      inner.style.fontSize = `${Math.max(0.5, (available - 2) / needed)}em`;
    }
  });
}

type Interval = [number, number];

/**
 * Збирає вертикальні "заборонені" інтервали (у CSS-пікселях від верху
 * документа), всередині яких не можна різати сторінку PDF:
 * кожен рядок тексту, картинки/полотна, рядки таблиць, заголовки
 * (разом з відступом до наступного рядка) та елементи з класом pdf-keep.
 */
function collectUnbreakableIntervals(doc: Document): Interval[] {
  const root = doc.body;
  const docTop = doc.documentElement.getBoundingClientRect().top;
  const result: Interval[] = [];
  const push = (top: number, bottom: number) => {
    if (bottom - top > 0.5) result.push([top - docTop, bottom - docTop]);
  };

  // Рядки тексту
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = doc.createRange();
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const parent = (node as Text).parentElement;
    if (!parent) continue;
    const tag = parent.tagName;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") continue;
    if (!(node as Text).data.trim()) continue;
    // Невидимий текст (кнопки, сховані на час знімка) вмістом не вважаємо:
    // інакше після останнього блока з'являється порожній аркуш
    if (doc.defaultView?.getComputedStyle(parent).visibility === "hidden") continue;
    range.selectNodeContents(node);
    for (const r of Array.from(range.getClientRects())) {
      push(r.top - 1, r.bottom + 1);
    }
  }

  // Неподільні елементи
  root
    .querySelectorAll("img, canvas, svg, tr, .pdf-keep")
    .forEach((el) => {
      if (doc.defaultView?.getComputedStyle(el).visibility === "hidden") return;
      const r = el.getBoundingClientRect();
      push(r.top, r.bottom);
    });

  // Підпис, який не можна відривати від наступного елемента (data-pdf-keep-next)
  root.querySelectorAll("[data-pdf-keep-next]").forEach((el) => {
    const next = el.nextElementSibling;
    if (!next) return;
    const r = el.getBoundingClientRect();
    const n = next.getBoundingClientRect();
    push(r.top, n.bottom + 4);
  });

  // Заголовки не повинні лишатися самі внизу сторінки
  root.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((el) => {
    const r = el.getBoundingClientRect();
    push(r.top, r.bottom + 28);
    // Якщо під заголовком короткий вступний абзац — тримаємо їх разом
    const next = el.nextElementSibling;
    if (next?.tagName === "P") {
      push(r.top, next.getBoundingClientRect().bottom + 28);
    }
  });

  return result.sort((a, b) => a[0] - b[0]);
}

/**
 * Обчислює позиції розрізів: кожна сторінка заповнюється максимально,
 * але розріз завжди припадає на проміжок між блоками/рядками.
 * Усі значення — у CSS-пікселях.
 */
function computePageBreaks(
  intervals: Interval[],
  contentEnd: number,
  pageHeight: number,
): number[] {
  const breaks: number[] = [0];
  let pos = 0;
  while (contentEnd - pos > pageHeight + 0.5) {
    const limit = pos + pageHeight;
    let y = limit;
    // Поки точка розрізу потрапляє всередину неподільного блоку —
    // піднімаємо її над цим блоком.
    for (let guard = 0; guard < 10000; guard++) {
      const hit = intervals.find(([a, b]) => a < y && y < b);
      if (!hit) break;
      y = hit[0] - 1;
    }
    // Якщо блок вищий за сторінку і підходящого місця немає — ріжемо по ліміту
    if (y <= pos + pageHeight * 0.3) y = limit;
    breaks.push(y);
    pos = y;
  }
  breaks.push(contentEnd);
  return breaks;
}

export function LabForm({
  sheetName,
  children,
  oopGrading,
}: {
  sheetName: string;
  children: ReactNode;
  oopGrading?: typeof import("@/labs/grading").OOP_GRADING;
}) {
  const lab = useCurrentLab();
  const oop = useOopLevel();
  const [values, setValues] = useState<Record<string, string>>({});
  const [keypadId, setKeypadId] = useState<string | null>(null);
  const headers = useRef<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Підказки, які учень відкривав. Зберігаються в localStorage окремо для
  // кожної роботи на HINTS_TTL_MS (30 днів), щоб позначка не зникала після
  // перезавантаження сторінки.
  const hintsKey = `physlab-hints:${lab?.slug ?? sheetName}`;
  const [usedHints, setUsedHints] = useState<Record<string, string>>(() =>
    loadUsedHints(hintsKey),
  );
  // Виходи зі сторінки роботи (lib/leave-tracker.ts) — окремо для кожної роботи
  const labOptions = useLabOptions();
  const leaves = useLeaveTracker(lab?.slug ?? sheetName, labOptions.track);
  const markHintUsed = useCallback(
    (id: string, title: string) => {
      setUsedHints((prev) => {
        if (prev[id]) return prev;
        saveUsedHint(hintsKey, id, title);
        return { ...prev, [id]: title };
      });
    },
    [hintsKey],
  );

  // Оточення, яке потрапляє у знімок PDF (форма + кнопки, без сторонньої обв'язки сторінки)
  const containerRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  // Керування покроковим режимом ООП (рівні 4–5): дозволяє повернути учня
  // на перший крок, де лежать поля «клас» і «прізвище»
  const stepApi = useRef<{
    goFirst: () => void;
    goToEl: (el: Element) => void;
  } | null>(null);
  const [popup, setPopup] = useState<PopupSpec | null>(null);
  // Кроки, де учень свідомо пішов далі без заповнення — повторно не питаємо
  const skippedSteps = useRef<Set<string>>(new Set());

  const setValue = useCallback((id: string, value: string) => {
    setValues((prev) => ({ ...prev, [id]: value }));
    setStatus("idle");
    setMessage(null);
    // Як тільки учень почав заповнювати поле — прибираємо червону рамку
    setErrors((prev) => {
      if (!prev[id] || isEmptyVal(value)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const ask = useCallback((spec: PopupSpec) => {
    setKeypadId(null);
    setPopup(spec);
  }, []);

  /** Підсвічує поля (червона рамка) повідомленням msg */
  const flag = useCallback((ids: string[], msg: string) => {
    setErrors((prev) => {
      const next = { ...prev };
      for (const id of ids) next[id] = msg;
      return next;
    });
  }, []);

  /** Підводить учня до першого незаповненого місця */
  const reveal = useCallback((m: Missing) => {
    stepApi.current?.goToEl(m.el);
    globalThis.setTimeout(() => {
      const target = document.getElementById(m.ids[0]) ?? m.el.parentElement;
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (target instanceof HTMLInputElement) {
        target.focus({ preventScroll: true });
      }
    }, 120);
  }, []);

  /** Спливаюча підказка: не вписано клас / прізвище */
  function showHard(fields: typeof REQUIRED_FIELDS) {
    ask({
      title: "Спершу впишіть дані",
      text: hardText(fields),
      tone: "block",
      primary: "Добре, впишу",
      onPrimary: () => {
        globalThis.setTimeout(() => {
          document
            .getElementById(fields[0].id)
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
          if (window.matchMedia?.("(pointer: fine)").matches) {
            document.getElementById(fields[0].id)?.focus({ preventScroll: true });
          }
        }, 120);
      },
    });
  }

  /**
   * Перевірка перед переходом на інший крок (ООП, рівні 4–5): клас і
   * прізвище блокують перехід, решта порожніх частин — лише підказка.
   */
  const guardStep = useCallback(
    (root: Element | null, key: string, proceed: () => void): boolean => {
      if (!root) return true;
      const hard = hardMissing(root, values);
      if (hard.length) {
        setErrors((prev) => {
          const next = { ...prev };
          for (const f of hard) next[f.id] = f.message;
          return next;
        });
        showHard(hard);
        return false;
      }
      const soft = findMissing(root, values);
      if (soft.length && !skippedSteps.current.has(key)) {
        for (const m of soft) flag(m.ids, "Тут ще порожньо");
        ask({
          title: "Тут ще не все заповнено",
          text: soft.map((m) => m.text).join(" "),
          tone: "soft",
          primary: "Заповню",
          onPrimary: () => reveal(soft[0]),
          secondary: "Далі без цього",
          onSecondary: () => {
            skippedSteps.current.add(key);
            proceed();
          },
        });
        return false;
      }
      return true;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [values, ask, flag, reveal],
  );

  /**
   * Перед PDF / відправленням (ООП): якщо ще є порожні частини — підказка
   * зі списком і вибором «Заповню» / «Все одно».
   */
  const guardAll = (proceed: () => void, skipLabel: string): boolean => {
    if (!oop || !containerRef.current) return true;
    const soft = findMissing(containerRef.current, values);
    if (!soft.length) return true;
    for (const m of soft) flag(m.ids, "Тут ще порожньо");
    const shown = soft.slice(0, 3).map((m) => m.text);
    if (soft.length > 3) shown.push(`І ще ${soft.length - 3}.`);
    ask({
      title: "Є незаповнені частини",
      text: shown.join(" "),
      tone: "soft",
      primary: "Заповню",
      onPrimary: () => reveal(soft[0]),
      secondary: skipLabel,
      onSecondary: proceed,
    });
    return false;
  };

  /**
   * Перевіряє обов'язкові поля (клас, прізвище). Якщо щось не заповнено —
   * підсвічує поля червоною рамкою, прокручує сторінку вгору й ставить
   * курсор у перше порожнє поле. Повертає true, якщо все гаразд.
   */
  const validateRequired = useCallback((): boolean => {
    const next: Record<string, string> = {};
    for (const f of REQUIRED_FIELDS) {
      if (!values[f.id]?.trim()) next[f.id] = f.message;
    }
    setErrors(next);
    const firstMissing = REQUIRED_FIELDS.find((f) => next[f.id]);
    if (!firstMissing) return true;
    // Покроковий режим: поля шапки лежать на першому кроці, а поточний
    // крок їх приховує — повертаємо учня на початок
    stepApi.current?.goFirst();
    if (oop) {
      showHard(REQUIRED_FIELDS.filter((f) => next[f.id]));
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    // На комп'ютері ставимо курсор у порожнє поле. На телефоні — ні, бо
    // відкрита клавіатура перекриє сторінку посеред прокрутки.
    if (window.matchMedia?.("(pointer: fine)").matches) {
      const focus = () =>
        document.getElementById(firstMissing.id)?.focus({ preventScroll: true });
      if ("onscrollend" in window) {
        window.addEventListener("scrollend", focus, { once: true });
      } else {
        globalThis.setTimeout(focus, 900);
      }
    }
    return false;
  }, [values, oop]);

  const registerHeader = useCallback((id: string, text: string) => {
    headers.current[id] = text;
  }, []);

  const ctx = useMemo(
    () => ({
      values,
      setValue,
      registerHeader,
      errors,
      usedHints,
      markHintUsed,
      openKeypad: (id: string) => oop && setKeypadId(id),
      guardStep,
    }),
    [values, setValue, registerHeader, errors, usedHints, markHintUsed, oop, guardStep],
  );

  const handleSubmit = async (confirmed = false) => {
    if (!validateRequired()) return;
    if (!confirmed && !guardAll(() => void handleSubmit(true), "Відправити все одно")) return;

    setStatus("sending");
    setMessage(null);
    try {
      const hintList = Object.values(usedHints);
      await submitLab(sheetName, {
        ...headers.current,
        ...values,
        hints_used: hintList.length ? hintList.join("; ") : "не використано",
        page_leaves: leaveSummary(leaves.events, leaves.enabled),
        oop_level: oop ? String(oop) : "",
      });
      setStatus("sent");
      setMessage("Роботу відправлено на перевірку.");
    } catch {
      setStatus("error");
      setMessage("Сталася помилка під час відправлення. Спробуйте ще раз.");
    }
  };

  // Видиме повідомлення біля кнопок, поки обов'язкові поля порожні.
  // Зникає саме, коли учень заповнив обидва поля (див. setValue).
  const missingFields = REQUIRED_FIELDS.some((f) => errors[f.id]);

  const generatePDF = async (confirmed = false) => {
    if (!validateRequired()) return;
    if (!confirmed && !guardAll(() => void generatePDF(true), "Скачати все одно")) return;
    // Знімаємо всю сторінку (document.body), а не лише контейнер форми,
    // щоб у PDF потрапила й шапка сторінки, яка рендериться над <LabForm>.
    const element = document.body;
    if (!element) return;

    setPdfLoading(true);
    // Ховаємо кнопки на час знімку, щоб вони не потрапили у PDF
    const prevVisibility = actionsRef.current?.style.visibility;
    if (actionsRef.current) actionsRef.current.style.visibility = "hidden";

    // Елементи керування, які не мають сенсу на надрукованій сторінці
    // (кнопки видалення/зміни розміру фото на ImageCanvas, підказка
    // "перетягніть сюди фото" тощо), позначаються класом pdf-hide — тут
    // вони ховаються лише на час знімку.
    const pdfHideEls = Array.from(
      element.querySelectorAll<HTMLElement>(".pdf-hide"),
    );
    const prevPdfHideVisibility = pdfHideEls.map((el) => el.style.visibility);
    pdfHideEls.forEach((el) => {
      el.style.visibility = "hidden";
    });

    // Таблиці в лабораторних обгорнуті в блок з класом overflow-x-auto —
    // він ховає частину широкої таблиці за горизонтальним скролом.
    // На час знімку для PDF прибираємо це обмеження, щоб уся таблиця
    // потрапила в документ і в PDF не було "прихованої" інформації.
    const scrollWrappers = Array.from(
      element.querySelectorAll<HTMLElement>(".overflow-x-auto"),
    );
    const prevOverflowX = scrollWrappers.map((el) => el.style.overflowX);
    scrollWrappers.forEach((el) => {
      el.style.overflowX = "visible";
    });

    // На час знімку прокручуємо сторінку на самий верх. Інакше копія
    // сторінки для html2canvas теж прокручена, і коли в ній довантажуються
    // шрифти, браузер підправляє прокрутку — знімок зсувається, і в PDF
    // зникає шапка роботи або розрізаються рядки. Потім повертаємо учня туди,
    // де він був.
    const prevScrollX = window.scrollX;
    const prevScrollY = window.scrollY;
    window.scrollTo(0, 0);
    // Позначки полів для зіставлення «жива сторінка ↔ копія» в onclone
    const untagFields = tagPdfFields(element);

    try {
      const pdf = new jsPDF({
        orientation: "p",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      // Робимо якісний знімок форми із заповненими даними,
      // паралельно збираємо технічну інформацію про клієнта
      // та підвантажуємо кириличний шрифт для тексту техсторінки
      // Чекаємо, поки браузер довантажить кастомні шрифти та всі картинки —
      // інакше знімок може встигнути зробитись до їх появи.
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      await waitForImages(element);

      // Схеми з блоків (SVG) малюємо на canvas ще в живій сторінці: у копії
      // для html2canvas вони можуть бути прихованими (інший крок, інша
      // вкладка) або відрендеритися порожніми
      const svgSnaps = await snapshotPdfSvgs(element);

      // Сторінка для PDF завжди «знімається» так, ніби вікно браузера має
      // ширину PDF_CAPTURE_WIDTH: з телефона PDF виглядає так само, як з
      // комп'ютера (а не вузька колонка з величезним шрифтом).
      const captureWidth = PDF_CAPTURE_WIDTH;
      const liveWidth = Math.max(
        document.documentElement.scrollWidth,
        document.body.scrollWidth,
      );
      const liveHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight,
      );
      // На ширшому «вікні» сторінка коротша; запас — бо блоки замість полів
      // можуть стати вищими.
      const docHeightEstimate =
        liveHeight * Math.min(1, Math.max(0.55, liveWidth / captureWidth)) * 1.3;

      // Лімити розміру canvas у браузерах (особливо iOS Safari ≈ 16.7 млн px):
      // для дуже довгих сторінок зменшуємо масштаб, щоб знімок не обрізався.
      const scale = Math.max(
        0.6,
        Math.min(
          1.5,
          16000 / docHeightEstimate,
          Math.sqrt(16_000_000 / (captureWidth * docHeightEstimate)),
        ),
      );

      // Проміжки, де дозволено розрізати сторінку (заповнюється в onclone)
      let intervals: Interval[] = [];
      let measuredContentEnd = 0;

      const [canvas, techInfo, hasCyrillicFont] = await Promise.all([
        html2canvas(element, {
          useCORS: true,
          scale,
          windowWidth: captureWidth,
          // html2canvas-pro сам коректно парсить сучасні CSS-кольори
          // (oklch/oklab тощо) у класичному рендері — foreignObjectRendering
          // тут не потрібен і до того ж ламає відображення картинок.
          foreignObjectRendering: false,
          backgroundColor: "#ffffff",
          imageTimeout: 15000,
          onclone: async (clonedDoc: Document) => {
            // 0) стилі з пам'яті браузера, а не повторним запитом до сервера
            await inlineStylesheets(clonedDoc);
            // 0.1) знімок завжди у світлій темі (PDF друкується на білому)
            applyPrintTheme(clonedDoc);
            // 0.15) покроковий режим ООП: у PDF — усі розділи
            clonedDoc
              .querySelectorAll<HTMLElement>("[data-step-hidden]")
              .forEach((el) => el.removeAttribute("data-step-hidden"));
            // 0.16) схема з блоків і фото: у PDF потрапляють обидві частини,
            //       незалежно від того, яка вкладка відкрита
            applySvgSnapshots(clonedDoc, svgSnaps);
            clonedDoc
              .querySelectorAll<HTMLElement>("[data-scheme-panel]")
              .forEach((panel) => {
                const kind = panel.getAttribute("data-scheme-panel");
                const hasPhoto = Boolean(panel.querySelector("figure img"));
                const root = panel.parentElement;
                const rootHasPhoto = Boolean(root?.querySelector("figure img"));
                const buildEmpty = root
                  ?.querySelector("[data-scheme-panel='build']")
                  ?.hasAttribute("data-scheme-empty");
                if (kind === "photo") {
                  panel.classList.remove("hidden");
                  if (!hasPhoto) panel.style.display = "none";
                } else if (kind === "build") {
                  panel.classList.remove("hidden");
                  // порожню схему не друкуємо, якщо є фото
                  if (buildEmpty && rootHasPhoto) panel.style.display = "none";
                }
              });
            // 0.17) спойлери (напр. «Джерела» в ООП) у PDF розкриті
            clonedDoc
              .querySelectorAll<HTMLElement>("[data-spoiler-body]")
              .forEach((el) => el.classList.remove("hidden"));
            // 0.2) тексти підказок у PDF не показуємо — лише позначку
            clonedDoc
              .querySelectorAll<HTMLElement>("[data-hint-body]")
              .forEach((el) => el.remove());
            // 1) input/textarea → div з повним текстом (переноси → <br>)
            replaceFieldsWithDivs(element, clonedDoc);
            // 2) чекаємо шрифти й картинки в копії: якщо виміряти макет до
            //    їх появи, текст після довантаження шрифту зсувається, і
            //    розрізи сторінок PDF потрапляють посеред рядків/фото
            await waitForClonedAssets(clonedDoc);
            // 2.1) формули, зменшені під вузький екран, — до справжнього розміру
            refitFormulas(clonedDoc);
            // 2.2) полотно графіка, намальоване на телефоні, — на всю ширину
            clonedDoc
              .querySelectorAll<HTMLCanvasElement>("canvas[data-graph-canvas]")
              .forEach((c) => {
                c.style.width = "100%";
                c.style.maxWidth = "720px";
                c.style.height = "auto";
              });
            // 3) міряємо макет уже після заміни, щоб знати, де можна різати
            intervals = collectUnbreakableIntervals(clonedDoc);
            const docTop = clonedDoc.documentElement.getBoundingClientRect().top;
            const bodyRect = clonedDoc.body.getBoundingClientRect();
            measuredContentEnd = bodyRect.bottom - docTop;
          },
        }),
        getClientTechInfo(),
        loadCyrillicFont(pdf),
      ]);

      // ---- Розбиття на сторінки A4 без розрізання рядків ----
      const pageWidthMm = 210;
      const pageHeightMm = 297;
      const marginYmm = 8; // білі поля зверху й знизу кожної сторінки

      const cssWidth = canvas.width / scale;
      const cssTotal = canvas.height / scale;
      // Прибираємо порожній "хвіст" внизу сторінки (відступи)
      const lastBottom = intervals.reduce((m, [, b]) => Math.max(m, b), 0);
      const contentEnd = Math.min(
        cssTotal,
        Math.max(lastBottom + 24, 1),
        measuredContentEnd || cssTotal,
      );
      const usableMm = pageHeightMm - 2 * marginYmm;
      const pageHeightCss = (usableMm / pageWidthMm) * cssWidth;

      const breaks = computePageBreaks(intervals, contentEnd, pageHeightCss);

      for (let i = 0; i < breaks.length - 1; i++) {
        // Сторінку без жодного рядка/картинки (смужка фону після останнього
        // блока) не додаємо — інакше в кінці виходить порожній аркуш
        if (
          i > 0 &&
          !intervals.some(([a, b]) => b > breaks[i] && a < breaks[i + 1])
        ) {
          continue;
        }
        const srcY = Math.round(breaks[i] * scale);
        const srcH = Math.min(
          canvas.height - srcY,
          Math.round(breaks[i + 1] * scale) - srcY,
        );
        if (srcH <= 0) continue;

        const slice = document.createElement("canvas");
        slice.width = canvas.width;
        slice.height = srcH;
        const sctx = slice.getContext("2d");
        if (!sctx) throw new Error("Не вдалося створити canvas для сторінки");
        sctx.fillStyle = "#ffffff";
        sctx.fillRect(0, 0, slice.width, slice.height);
        sctx.drawImage(
          canvas,
          0,
          srcY,
          canvas.width,
          srcH,
          0,
          0,
          canvas.width,
          srcH,
        );

        if (i > 0) pdf.addPage();
        pdf.addImage(
          slice.toDataURL("image/jpeg", 0.85),
          "JPEG",
          0,
          marginYmm,
          pageWidthMm,
          (srcH / canvas.width) * pageWidthMm,
          undefined,
          "MEDIUM",
        );
      }

      const imgWidth = pageWidthMm;

      // Технічна інформація йде окремою сторінкою в самому кінці файлу
      const hintTitles = Object.values(usedHints);
      techInfo["Використані підказки"] = hintTitles.length
        ? `${hintTitles.length}: ${hintTitles.join("; ")}`
        : "не використовувались";
      // PT Sans у PDF не має нижніх індексів (R₀) — пишемо звичайними цифрами
      techInfo["Використані підказки"] = techInfo["Використані підказки"].replace(
        /[₀-₉]/g,
        (c) => String(c.charCodeAt(0) - 0x2080),
      );
      if (oop) techInfo["Варіант"] = `адаптований для учнів з ООП, рівень підтримки ${oop}`;
      Object.assign(techInfo, leaveTechInfo(leaves.events, leaves.enabled));
      // збереження файлу (діалог «Зберегти як») — не вихід зі сторінки
      suspendLeaveTracking(5000, true);
      addTechInfoPage(pdf, techInfo, imgWidth, hasCyrillicFont);

      pdf.save(`${values.klas} ${values.name}.pdf`);
    } catch (error) {
      console.error("Помилка генерації PDF:", error);
      alert(
        "Не вдалося створити файл через обмеження браузера. Відкриваємо друк.",
      );
      window.print();
    } finally {
      untagFields();
      if (actionsRef.current)
        actionsRef.current.style.visibility = prevVisibility ?? "visible";
      pdfHideEls.forEach((el, i) => {
        el.style.visibility = prevPdfHideVisibility[i];
      });
      scrollWrappers.forEach((el, i) => {
        el.style.overflowX = prevOverflowX[i];
      });
      window.scrollTo(prevScrollX, prevScrollY);
      setPdfLoading(false);
    }
  };

  return (
    <LabFormContext.Provider value={ctx}>
      <div ref={containerRef} className={`space-y-5 sm:space-y-8 ${oop ? `oop-mode oop-${oop}` : ""}`}>
        {oop > 0 && <OopBadge level={oop} />}
        {oop > 0 ? <OopGradingCriteria level={oop as 3 | 4 | 5} grading={oopGrading} /> : <GradingCriteria />}
        {oop >= 4 ? <StepMode apiRef={stepApi}>{children}</StepMode> : children}
        {!oop && <HintsSummary usedHints={usedHints} />}
        {lab && <LabSources lab={lab} />}
        {popup && <OopPopup spec={popup} onClose={() => setPopup(null)} />}
        {leaves.last && (
          <LeaveToast
            event={leaves.last}
            count={leaves.events.filter((e) => e.kind === "leave").length}
            oop={oop}
            onClose={leaves.dismiss}
          />
        )}
        <NumericKeypad
          activeId={keypadId}
          value={keypadId ? (values[keypadId] ?? "") : ""}
          onChange={(v) => keypadId && setValue(keypadId, v)}
          onClose={() => setKeypadId(null)}
        />
        <div
          data-docx-skip
          ref={actionsRef}
          className="flex flex-col items-center gap-3 pt-4"
        >
          {missingFields && (
            <p
              role="alert"
              className="max-w-xl rounded-xl border-2 border-destructive/60 bg-destructive/10 px-4 py-2.5 text-center text-base font-semibold text-destructive"
            >
              {missingMessage(oop >= 4)}
            </p>
          )}
          {message && (
            <p
              className={`text-sm font-medium ${
                status === "error"
                  ? "text-destructive"
                  : "text-accent-foreground"
              }`}
            >
              {message}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={status === "sending" || status === "sent"}
              className="rounded-full bg-gradient-accent px-10 py-3 font-display text-base font-semibold text-accent-foreground shadow-lift transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
              hidden={sendEnabled}
            >
              {status === "sending"
                ? "Відправляємо…"
                : status === "sent"
                  ? "Відправлено"
                  : "Відправити"}
            </button>
            <button
              type="button"
              onClick={() => void generatePDF()}
              disabled={status === "sending" || status === "sent" || pdfLoading}
              className="rounded-full bg-gradient-accent px-10 py-3 font-display text-base font-semibold text-accent-foreground shadow-lift transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pdfLoading ? "Формуємо PDF…" : "Скачати PDF"}
            </button>
          </div>
          <a
            href={sitePath(`${INSTRUCTION_PATH}#vidpravka`)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground underline underline-offset-4 transition hover:text-foreground"
          >
            <Send className="size-4" aria-hidden />
            Як надіслати роботу на перевірку?
          </a>
        </div>
      </div>
    </LabFormContext.Provider>
  );
}

/** Позначка адаптованого варіанта (видно на сторінці й у PDF) */
function OopBadge({ level }: { level: number }) {
  return (
    <p className="pdf-keep flex items-center gap-2 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-2.5 text-sm text-foreground">
      <span className="shrink-0 whitespace-nowrap rounded-full bg-gradient-accent px-2.5 py-0.5 text-xs font-bold text-accent-foreground">ООП · {level}</span>
      Адаптований варіант роботи (рівень підтримки {level})
    </p>
  );
}

/**
 * Покроковий режим (ООП, рівні 4–5): на екрані один розділ, внизу —
 * прогрес і кнопки «Назад / Далі». Інші розділи лише приховані (дані
 * зберігаються), а в PDF потрапляють усі.
 */
function StepMode({
  children,
  apiRef,
}: {
  children: ReactNode;
  apiRef?: {
    current: { goFirst: () => void; goToEl: (el: Element) => void } | null;
  };
}) {
  const steps = Children.toArray(children).filter(isValidElement);
  const boxes = useRef<(HTMLDivElement | null)[]>([]);
  // Розділи, які в цьому варіанті нічого не показують (напр. творче
  // завдання для рівнів 4–5), кроками не рахуємо
  const [visible, setVisible] = useState<number[]>(() => steps.map((_, i) => i));
  useLayoutEffect(() => {
    const v = steps.map((_, i) => i).filter((i) => (boxes.current[i]?.childElementCount ?? 1) > 0);
    setVisible((prev) => (prev.join() === v.join() ? prev : v));
  });
  const [pos, setPos] = useState(0);
  const step = visible[Math.min(pos, visible.length - 1)] ?? 0;
  const total = visible.length;
  const { guardStep } = useLabForm();
  const next = () => {
    const proceed = () => go(pos + 1);
    if (guardStep(boxes.current[step] ?? null, String(step), proceed)) proceed();
  };
  const go = (n: number) => {
    setPos(Math.max(0, Math.min(total - 1, n)));
    window.setTimeout(() => {
      document.querySelector("[data-step-current]")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 30);
  };
  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = {
      goFirst: () => go(0),
      goToEl: (el) => {
        const i = boxes.current.findIndex((b) => b?.contains(el));
        const vi = visible.indexOf(i);
        if (vi >= 0) setPos(vi);
      },
    };
    return () => {
      apiRef.current = null;
    };
  });
  return (
    <>
      {steps.map((child, i) => (
        <div
          key={i}
          ref={(el) => {
            boxes.current[i] = el;
          }}
          data-step-hidden={i === step ? undefined : ""}
          data-step-current={i === step ? "" : undefined}
          className="scroll-mt-4 space-y-5 [&[data-step-hidden]]:hidden"
        >
          {child}
        </div>
      ))}
      <div data-html2canvas-ignore data-docx-skip className="sticky bottom-3 z-30 rounded-2xl border border-border bg-card/95 p-3 shadow-lift backdrop-blur">
        <div className="mb-2 h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
          <div className="h-full rounded-full bg-gradient-accent transition-all" style={{ width: `${((pos + 1) / total) * 100}%` }} />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(pos - 1)}
            disabled={pos === 0}
            className="rounded-full border border-border px-5 py-2.5 text-base font-semibold text-foreground disabled:opacity-40"
          >
            ← Назад
          </button>
          <span className="flex-1 text-center text-sm font-medium text-muted-foreground" aria-live="polite">
            Крок {pos + 1} з {total}
          </span>
          <button
            type="button"
            onClick={next}
            disabled={pos >= total - 1}
            className="rounded-full bg-gradient-accent px-5 py-2.5 text-base font-semibold text-accent-foreground disabled:opacity-40"
          >
            Далі →
          </button>
        </div>
      </div>
    </>
  );
}

/** Позначка внизу роботи (і в PDF), якщо учень відкривав підказки */
function HintsSummary({ usedHints }: { usedHints: Record<string, string> }) {
  const titles = Object.values(usedHints);
  if (!titles.length) return null;
  return (
    <div data-docx-skip className="pdf-keep flex gap-3 rounded-2xl border-2 border-dashed border-amber-500/70 bg-amber-50 p-4 text-sm text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
      <Eye className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div>
        <p className="font-semibold">
          Під час виконання роботи використано підказки: {titles.length}
        </p>
        <ul className="mt-1 list-disc pl-5">
          {titles.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="mt-1 text-xs opacity-80">
          Позначка автоматично потрапляє у PDF, щоб учитель урахував це під час оцінювання.
        </p>
      </div>
    </div>
  );
}

export function StudentBlock() {
  return (
    <div data-docx-skip className="grid gap-4 rounded-2xl border border-border bg-card p-4 shadow-card sm:grid-cols-2 sm:p-6">
      <RequiredField id="klas" label="Впишіть ваш клас" placeholder="Клас" />
      <RequiredField
        id="name"
        label="Впишіть ваше прізвище та ім'я"
        placeholder="Прізвище, ім'я"
      />
    </div>
  );
}

/** Поле шапки, яке обов'язково треба заповнити перед формуванням PDF */
function RequiredField({
  id,
  label,
  placeholder,
}: {
  id: string;
  label: string;
  placeholder: string;
}) {
  const { errors } = useLabForm();
  const error = errors[id];
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-semibold text-foreground">
        {label} <span className="text-destructive">*</span>
      </span>
      <TextInput id={id} placeholder={placeholder} invalid={Boolean(error)} />
      {error && (
        <span
          id={`${id}-error`}
          role="alert"
          className="pdf-hide -mt-1 text-xs text-destructive"
        >
          {error}
        </span>
      )}
    </label>
  );
}

export function TextInput({
  id,
  placeholder,
  type = "text",
  invalid = false,
}: {
  id: string;
  placeholder?: string;
  type?: "text" | "number";
  invalid?: boolean;
}) {
  const { values, setValue } = useLabForm();
  return (
    <input
      id={id}
      type={type}
      placeholder={placeholder}
      value={values[id] ?? ""}
      onChange={(e) => setValue(id, e.target.value)}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${id}-error` : undefined}
      className={`w-full rounded-lg border bg-background px-3 py-2 text-base text-foreground outline-none transition focus:ring-2 sm:text-sm ${
        invalid
          ? "border-destructive ring-2 ring-destructive/25 focus:border-destructive focus:ring-destructive/30"
          : "border-input focus:border-ring focus:ring-ring/30"
      }`}
    />
  );
}

export function Answer({ id, rows = 4 }: { id: string; rows?: number }) {
  const { values, setValue } = useLabForm();
  return (
    <textarea
      id={id}
      rows={rows}
      value={values[id] ?? ""}
      onChange={(e) => setValue(id, e.target.value)}
      className="w-full rounded-xl border border-input bg-card px-3 py-2.5 text-base leading-relaxed sm:px-4 sm:py-3 sm:text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30"
    />
  );
}

/**
 * Поле для числа/короткої відповіді.
 * У таблиці займає всю ширину клітинки, а в тексті ("R₀ = [   ] кОм") —
 * компактне й стоїть в одному рядку з одиницями (див. .lab-cell у styles.css).
 */
export function Cell({
  id,
  type = "text",
}: {
  id: string;
  type?: "text" | "number";
}) {
  const { values, setValue, openKeypad, errors } = useLabForm();
  const oop = useOopLevel();
  const invalid = Boolean(errors[id]);
  return (
    <input
      id={id}
      type={type}
      aria-invalid={invalid || undefined}
      // ООП: замість системної клавіатури — велика екранна цифрова
      inputMode={oop ? "none" : type === "number" ? "decimal" : undefined}
      onFocus={() => openKeypad(id)}
      value={values[id] ?? ""}
      onChange={(e) => setValue(id, e.target.value)}
      className={`lab-cell rounded-md border bg-background px-2 py-1.5 text-center text-base text-foreground outline-none transition focus:ring-2 sm:text-sm ${
        invalid
          ? "border-destructive ring-2 ring-destructive/25 focus:border-destructive focus:ring-destructive/30"
          : "border-input focus:border-ring focus:ring-ring/30"
      }`}
    />
  );
}

/** Заголовок стовпця — його текст також потрапляє у звіт, як у старій версії */
export function HeaderCell({
  id,
  children,
  text,
  ...rest
}: {
  id: string;
  children: ReactNode;
  text: string;
  rowSpan?: number;
  colSpan?: number;
}) {
  const { registerHeader } = useLabForm();
  registerHeader(id, text);
  return (
    <th
      {...rest}
      className="border border-border bg-surface px-2 py-2 text-center text-xs font-semibold text-foreground sm:px-3 sm:text-sm"
    >
      {children}
    </th>
  );
}

export function LabTable({ children }: { children: ReactNode }) {
  return <ScrollTable>{children}</ScrollTable>;
}

/**
 * Обгортка для широкої таблиці: на телефоні таблиця гортається вбік,
 * а з боків з'являється тінь-підказка, що там є ще стовпці.
 */
function ScrollTable({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const left = el.scrollLeft > 2;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    setEdges((p) => (p.left === left && p.right === right ? p : { left, right }));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [update]);

  return (
    <div className="relative">
      <div
        ref={ref}
        onScroll={update}
        className="overflow-x-auto rounded-2xl border border-border bg-card p-1.5 shadow-card sm:p-2"
      >
        <table className="lab-table w-full border-collapse">{children}</table>
      </div>
      <div
        aria-hidden
        className={`pdf-hide pointer-events-none absolute inset-y-px left-px w-6 rounded-l-2xl bg-gradient-to-r from-foreground/10 to-transparent transition-opacity ${edges.left ? "opacity-100" : "opacity-0"}`}
      />
      <div
        aria-hidden
        className={`pdf-hide pointer-events-none absolute inset-y-px right-px w-6 rounded-r-2xl bg-gradient-to-l from-foreground/10 to-transparent transition-opacity ${edges.right ? "opacity-100" : "opacity-0"}`}
      />
      {edges.right && !edges.left && (
        <p className="pdf-hide mt-1 text-right text-xs text-muted-foreground sm:hidden">
          Гортайте таблицю вбік →
        </p>
      )}
    </div>
  );
}

export function Td({
  children,
  rowSpan,
  colSpan,
}: {
  children?: ReactNode;
  rowSpan?: number;
  colSpan?: number;
}) {
  return (
    <td
      rowSpan={rowSpan}
      colSpan={colSpan}
      className="border border-border px-1.5 py-1.5 text-center align-middle text-sm text-foreground sm:px-2"
    >
      {children}
    </td>
  );
}
