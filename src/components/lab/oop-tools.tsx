import { useEffect, useState } from "react";
import { Delete, Square, Volume2, X } from "lucide-react";

/* ================================================================== */
/*  Автоматичні засоби підтримки                                       */
/* ================================================================== */

/** Кнопка «Прочитати вголос» (озвучення браузера, українською) */
export function ReadAloud({ targetRef }: { targetRef: React.RefObject<HTMLElement | null> }) {
  const [speaking, setSpeaking] = useState(false);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  useEffect(() => () => {
    if (supported) window.speechSynthesis.cancel();
  }, [supported]);
  if (!supported) return null;

  const toggle = () => {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const el = targetRef.current;
    if (!el) return;
    const clone = el.cloneNode(true) as HTMLElement;
    clone.querySelectorAll(".katex-html, button, .pdf-hide, [aria-hidden='true']").forEach((n) => n.remove());
    const text = (clone.innerText || clone.textContent || "").replace(/\s+/g, " ").trim();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "uk-UA";
    u.rate = 0.9;
    const voice = synth.getVoices().find((v) => v.lang.startsWith("uk"));
    if (voice) u.voice = voice;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(u);
    setSpeaking(true);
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
