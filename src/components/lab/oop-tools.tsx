import { useEffect, useState, useSyncExternalStore } from "react";
import { Delete, Square, Volume2, X } from "lucide-react";

/* ================================================================== */
/*  Автоматичні засоби підтримки                                       */
/* ================================================================== */

/* ---------------- озвучення з паузами між абзацами ---------------- */

/** Пауза між абзацами / пунктами / заголовками, мс */
const PARAGRAPH_PAUSE = 800;
/** Пауза між реченнями всередині довгого абзацу, мс */
const SENTENCE_PAUSE = 250;
/** Абзаци довші за це ділимо на речення (довгі репліки браузер обриває) */
const LONG_PARAGRAPH = 220;

type Chunk = { text: string; pause: number };

let speechToken = 0;

/* ---- озвучення можна вимкнути (?voice=0 або кнопкою на сторінці роботи) ---- */
let voiceOn = true;
const voiceListeners = new Set<() => void>();
export function setVoiceEnabled(on: boolean, notify = true) {
  if (voiceOn === on) return;
  voiceOn = on;
  if (!on && typeof window !== "undefined" && "speechSynthesis" in window) {
    speechToken++;
    window.speechSynthesis.cancel();
  }
  if (notify) voiceListeners.forEach((l) => l());
}
export function isVoiceEnabled() {
  return voiceOn;
}
/** Чи увімкнене озвучення (оновлюється при перемиканні) */
export function useVoiceEnabled() {
  return useSyncExternalStore(
    (cb) => {
      voiceListeners.add(cb);
      return () => voiceListeners.delete(cb);
    },
    () => voiceOn,
    () => true,
  );
}

const canSpeak = () =>
  typeof window !== "undefined" && "speechSynthesis" in window;

/** Ділить абзаци на репліки: кожен абзац окремо, довгі — ще й по реченнях */
function toChunks(paragraphs: string[]): Chunk[] {
  const out: Chunk[] = [];
  for (const raw of paragraphs) {
    const para = raw.replace(/\s+/g, " ").trim();
    if (!para) continue;
    const parts =
      para.length > LONG_PARAGRAPH
        ? para.split(/(?<=[.!?…])\s+/).filter(Boolean)
        : [para];
    parts.forEach((t, k) =>
      out.push({
        text: t,
        pause: k === parts.length - 1 ? PARAGRAPH_PAUSE : SENTENCE_PAUSE,
      }),
    );
  }
  return out;
}

/**
 * Озвучує абзаци по черзі з паузою між ними. Новий виклик перериває
 * попередній. onEnd викликається, коли все прочитано (не при перериванні).
 */
export function speakParagraphs(paragraphs: string[], onEnd?: () => void) {
  if (!canSpeak() || !voiceOn) return;
  const synth = window.speechSynthesis;
  const chunks = toChunks(paragraphs);
  const mine = ++speechToken;
  synth.cancel();
  const voice = synth.getVoices().find((v) => v.lang.startsWith("uk"));
  let i = 0;
  const next = () => {
    if (mine !== speechToken) return;
    if (i >= chunks.length) {
      onEnd?.();
      return;
    }
    const c = chunks[i++];
    const u = new SpeechSynthesisUtterance(c.text);
    u.lang = "uk-UA";
    u.rate = 0.9;
    if (voice) u.voice = voice;
    u.onend = () => {
      if (mine === speechToken) globalThis.setTimeout(next, i >= chunks.length ? 0 : c.pause);
    };
    u.onerror = () => {
      if (mine === speechToken) onEnd?.();
    };
    synth.speak(u);
  };
  next();
}

/** Озвучити короткий текст (або кілька абзаців із паузами) українською */
export function speakText(text: string | string[]) {
  speakParagraphs(Array.isArray(text) ? text : [text]);
}

export function stopSpeaking() {
  speechToken++;
  if (canSpeak()) window.speechSynthesis.cancel();
}

/** Абзаци елемента для озвучення: один абзац, пункт списку чи заголовок — окремо */
function paragraphsOf(el: HTMLElement): string[] {
  const clone = el.cloneNode(true) as HTMLElement;
  clone
    .querySelectorAll(
      ".katex-html, button, .pdf-hide, [aria-hidden='true'], [hidden], script, style, iframe, video, audio, svg, canvas, table",
    )
    .forEach((n) => n.remove());
  // посилання-адреси (запасні посилання під відео тощо) не читаємо
  clone.querySelectorAll("a").forEach((a) => {
    if (/^https?:\/\//i.test((a.textContent ?? "").trim())) a.remove();
  });
  const BLOCKS = "p, li, h1, h2, h3, h4, h5, h6, legend, tr, figcaption, dt, dd, blockquote";
  clone.querySelectorAll(BLOCKS).forEach((b) => {
    b.append(clone.ownerDocument.createTextNode("\n"));
  });
  return (clone.textContent ?? "").split(/\n+/).map((t) => t.trim()).filter(Boolean);
}

/** Кнопка «Прочитати вголос» (озвучення браузера, українською) */
export function ReadAloud({ targetRef }: { targetRef: React.RefObject<HTMLElement | null> }) {
  const [speaking, setSpeaking] = useState(false);
  const voice = useVoiceEnabled();
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  useEffect(() => () => {
    if (supported) stopSpeaking();
  }, [supported]);
  if (!supported || !voice) return null;

  const toggle = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const el = targetRef.current;
    if (!el) return;
    setSpeaking(true);
    speakParagraphs(paragraphsOf(el), () => setSpeaking(false));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      data-html2canvas-ignore
      aria-label={speaking ? "Зупинити читання" : "Прочитати вголос"}
      title={speaking ? "Зупинити читання" : "Прочитати вголос"}
      className={`ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition ${
        speaking ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card text-foreground hover:bg-muted"
      }`}
    >
      {speaking ? <Square className="size-4" /> : <Volume2 className="size-4" />}
      <span className="hidden sm:inline">{speaking ? "Стоп" : "Прочитати"}</span>
    </button>
  );
}

/**
 * Екранна цифрова клавіатура для полів з числами (у варіанті ООП):
 * з'являється внизу екрана, коли учень торкається клітинки.
 */
export function NumericKeypad({
  activeId,
  value,
  onChange,
  onClose,
}: {
  activeId: string | null;
  value: string;
  onChange: (v: string) => void;
  onClose: () => void;
}) {
  if (!activeId) return null;
  const keys = ["7", "8", "9", "4", "5", "6", "1", "2", "3", ",", "0", "−"];
  const press = (k: string) => {
    if (k === "−") onChange(value.startsWith("-") ? value.slice(1) : `-${value}`);
    else if (k === "," && value.includes(",")) return;
    else onChange(value + k);
  };
  return (
    <div
      data-html2canvas-ignore
      data-docx-skip
      role="dialog"
      aria-label="Цифрова клавіатура"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-popover/95 p-3 shadow-lift backdrop-blur"
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="mx-auto flex max-w-md items-center gap-2 pb-2">
        <span className="flex-1 truncate rounded-xl border border-border bg-card px-3 py-2 text-right font-mono text-xl tabular-nums text-foreground">
          {value || "\u00A0"}
        </span>
        <button type="button" onClick={onClose} aria-label="Закрити клавіатуру" className="rounded-xl border border-border bg-card p-3 hover:bg-muted">
          <X className="size-5" />
        </button>
      </div>
      <div className="mx-auto grid max-w-md grid-cols-4 gap-2">
        {keys.map((k, i) => (
          <button
            key={k}
            type="button"
            onClick={() => press(k)}
            style={{ gridColumn: (i % 3) + 1 }}
            className="rounded-xl border border-border bg-card py-3 text-xl font-semibold text-foreground hover:bg-muted active:scale-95"
          >
            {k}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onChange(value.slice(0, -1))}
          aria-label="Стерти"
          className="col-start-4 row-start-1 row-span-2 flex items-center justify-center rounded-xl border border-border bg-card hover:bg-muted"
        >
          <Delete className="size-6" />
        </button>
        <button
          type="button"
          onClick={onClose}
          className="col-start-4 row-start-3 row-span-2 rounded-xl bg-gradient-accent text-lg font-bold text-accent-foreground"
        >
          Готово
        </button>
      </div>
    </div>
  );
}
