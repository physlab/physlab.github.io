import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Settings2, X } from "lucide-react";
import { GraphModeSegment, labHref, useLinkOptions, type LinkOptions } from "@/components/labs-list";
import { GRAPH_MODES } from "@/components/lab/graph-task";

/*
 * Кнопка «Налаштування видачі» у шапці сторінки класу / демо.
 * Відкриває вікно з перемикачами (фіксація виходів, озвучення для ООП)
 * і пояснює, як із них формується покликання для учня (track=1, voice=0).
 */
export function LinkSettingsButton({ sampleSlug, graphSlug }: { sampleSlug?: string; graphSlug?: string }) {
  const [open, setOpen] = useState(false);
  const [opts, setOpts] = useLinkOptions();
  const changed = opts.track || !opts.voice || opts.graph !== "auto";
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative inline-flex h-9 items-center gap-2 rounded-full border border-current/25 bg-white/10 px-3 text-sm font-medium backdrop-blur transition hover:bg-white/20"
        aria-haspopup="dialog"
        title="Налаштування видачі робіт учням"
      >
        <Settings2 className="size-4" />
        <span className="hidden sm:inline">Налаштування видачі</span>
        {changed && <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-amber-400 ring-2 ring-white/60" aria-label="змінено" />}
      </button>
      {open && <SettingsDialog opts={opts} onChange={setOpts} onClose={() => setOpen(false)} sampleSlug={sampleSlug} graphSlug={graphSlug} />}
    </>
  );
}

function SettingsDialog({
  opts,
  onChange,
  onClose,
  sampleSlug = "my-lab",
  graphSlug,
}: {
  opts: LinkOptions;
  onChange: (o: LinkOptions) => void;
  onClose: () => void;
  sampleSlug?: string;
  graphSlug?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    ref.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const plain = origin + labHref(sampleSlug, "auto", 0, undefined, opts);
  const oop = origin + labHref(sampleSlug, "auto", 4, undefined, opts);

  const graphLab = graphSlug ? origin + labHref(graphSlug, opts.graph, 0, undefined, opts) : "";
  const toggle = (key: "track" | "voice", title: string, on: string, off: string, param: string, def: boolean) => (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 hover:bg-muted/50">
      <input
        type="checkbox"
        checked={opts[key]}
        onChange={(e) => onChange({ ...opts, [key]: e.target.checked })}
        className="mt-1 size-5 shrink-0 accent-[var(--primary)]"
      />
      <span className="min-w-0 space-y-1">
        <span className="block font-semibold text-foreground">{title}</span>
        <span className="block text-sm text-muted-foreground">{opts[key] ? on : off}</span>
        <span className="block text-xs">
          В адресі:{" "}
          {opts[key] === def ? (
            <span className="text-muted-foreground">нічого не додається (типово)</span>
          ) : (
            <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-amber-900">{param}</code>
          )}
        </span>
      </span>
    </label>
  );

  return createPortal(
    <div className="fixed inset-0 z-[1200] flex items-start justify-center overflow-y-auto bg-black/40 p-3 sm:items-center" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="link-settings-title"
        className="w-full max-w-xl space-y-4 rounded-3xl border border-border bg-card p-5 text-foreground shadow-2xl outline-none"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="link-settings-title" className="font-display text-xl font-bold">Налаштування видачі</h2>
            <p className="text-sm text-muted-foreground">
              Діють на всі покликання цієї сторінки: відкриття роботи, кнопку копіювання, бланк DOCX і архів.
              Вибір запам’ятовується у вашому браузері.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Закрити" className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted">
            <X className="size-5" />
          </button>
        </div>

        {toggle(
          "track",
          "Фіксувати виходи зі сторінки роботи",
          "Учень бачить коротке сповіщення (зникає саме за 2 с), коли повертається на сторінку; кількість і тривалість виходів потрапляють у PDF.",
          "Типово виходи не фіксуються: сповіщення немає, у PDF — «не відстежувалися». Увімкніть, якщо учням не дозволено користуватися іншими сайтами.",
          "track=1",
          false,
        )}
        {toggle(
          "voice",
          "Озвучення для учнів з ООП",
          "В ООП-варіанті є кнопки «Прочитати», спливаючі підказки читаються вголос. Учень може вимкнути озвучення кнопкою на сторінці роботи.",
          "Озвучення в ООП-варіанті вимкнене (учень може ввімкнути його кнопкою на сторінці роботи).",
          "voice=0 (лише для ООП-покликань)",
          true,
        )}

        <div className="space-y-2 rounded-xl border border-border p-3">
          <p className="font-semibold text-foreground">Режим графіків</p>
          <p className="text-sm text-muted-foreground">
            Для всіх робіт із графіками (позначка «графік» у списку). Зміна тут скидає режими, обрані в рядках окремих робіт;
            після цього в рядку роботи можна знову задати інший режим лише для неї.
          </p>
          <GraphModeSegment mode={opts.graph} onChange={(graph) => onChange({ ...opts, graph })} full />
          <ul className="space-y-0.5 text-sm text-muted-foreground">
            <li><b className="text-foreground">Авто</b> — графік будується сам за даними таблиці.</li>
            <li><b className="text-foreground">Вручну</b> — учень наносить точки й проводить лінію на сайті («міліметрівка» з інструментами).</li>
            <li><b className="text-foreground">Фото</b> — учень будує графік на аркуші, фотографує й додає фото у звіт.</li>
          </ul>
          <p className="text-xs">
            В адресі:{" "}
            {opts.graph === "auto" ? (
              <span className="text-muted-foreground">нічого не додається (типово)</span>
            ) : (
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-amber-900">graph={opts.graph}</code>
            )}
            <span className="text-muted-foreground"> — лише для робіт із графіками; в ООП-варіантах графіка немає — там свої завдання.</span>
          </p>
        </div>

        <div className="space-y-2 rounded-2xl bg-muted/60 p-3 text-sm">
          <p className="font-semibold">Як формується покликання</p>
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            <li><code className="font-mono">track=1</code> — {opts.track ? "додається до кожного покликання: виходи фіксуються" : "не додається: виходи не фіксуються (типово)"}</li>
            <li><code className="font-mono">voice=0</code> — {opts.voice ? "не додається: озвучення ввімкнене" : "додається лише до покликань з ООП-рівнем"}</li>
            <li><code className="font-mono">graph=manual|photo</code> — {opts.graph === "auto" ? "не додається: графіки будуються автоматично" : `додається graph=${opts.graph} (${GRAPH_MODES.find((m) => m.id === opts.graph)?.short})`} до покликань робіт із графіками; у рядку роботи можна обрати інший режим</li>
            <li><code className="font-mono">oop=3|4|5</code> — задається окремо для кожної роботи в списку</li>
          </ul>
          <p className="pt-1 font-semibold">Приклад</p>
          <p className="break-all font-mono text-xs">{plain}</p>
          {opts.graph !== "auto" && graphLab && <p className="break-all font-mono text-xs">{graphLab} <span className="font-sans text-muted-foreground">(робота з графіком)</span></p>}
          <p className="break-all font-mono text-xs">{oop} <span className="font-sans text-muted-foreground">(ООП, рівень 4)</span></p>
        </div>

        <div className="flex flex-wrap justify-between gap-2">
          <button
            type="button"
            onClick={() => onChange({ track: false, voice: true, graph: "auto" })}
            disabled={!opts.track && opts.voice && opts.graph === "auto"}
            className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-40"
          >
            Типові налаштування
          </button>
          <button type="button" onClick={onClose} className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">
            Готово
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
