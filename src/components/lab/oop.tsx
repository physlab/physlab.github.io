import { useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Check } from "lucide-react";
import { useLabField } from "./lab-form";
import { useOopLevel, type OopLevel } from "./oop-context";

/* ================================================================== */
/*  Адаптовані завдання для учнів з ООП                                */
/*                                                                    */
/*  У файлі роботи:                                                    */
/*    <OopHide min={4}>…звичайне завдання…</OopHide>                   */
/*    <OopOnly min={4}>…адаптоване завдання…</OopOnly>                 */
/*    <Choice id="…" question="…" options={["…","…"]} />                */
/*    <WordBank id="…" text="Опір дроту [___] під час нагрівання"       */
/*              words={["збільшується","зменшується"]} />              */
/*    <OrderSteps id="…" steps={["перший","другий",…]} />              */
/*  Відповіді зберігаються у формі й потрапляють у PDF.                */
/* ================================================================== */

/** Показати вміст лише в адаптованому варіанті (рівень ≥ min, ≤ max) */
export function OopOnly({ min = 3, max = 5, children }: { min?: OopLevel; max?: OopLevel; children: ReactNode }) {
  const level = useOopLevel();
  return level >= min && level <= max && level > 0 ? <>{children}</> : null;
}

/** Сховати вміст в адаптованому варіанті рівня ≥ min (звичайний — показується) */
export function OopHide({ min = 3, children }: { min?: OopLevel; children: ReactNode }) {
  const level = useOopLevel();
  return level >= min ? null : <>{children}</>;
}

/* ---------------- вибір відповіді ---------------- */

/**
 * Вибір однієї відповіді великими картками. options — рядки або
 * { text, img } (картинка для рівня 5).
 */
export function Choice({
  id,
  question,
  options,
}: {
  id: string;
  question?: ReactNode;
  options: (string | { text: string; img?: string })[];
}) {
  const [value, setValue] = useLabField(id);
  const opts = options.map((o) => (typeof o === "string" ? { text: o } : o));
  return (
    <fieldset className="space-y-2">
      {question && <legend className="mb-2 font-medium text-foreground">{question}</legend>}
      <div className={`grid gap-2 ${opts.length > 2 ? "sm:grid-cols-2" : "grid-cols-2"}`}>
        {opts.map((o) => {
          const selected = value === o.text;
          return (
            <button
              key={o.text}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setValue(selected ? "" : o.text)}
              className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base transition ${
                selected ? "border-accent bg-accent/10 font-semibold" : "border-border bg-card hover:bg-muted"
              }`}
            >
              <span
                data-docx-box
                className={`flex size-6 shrink-0 items-center justify-center rounded-md border-2 ${
                  selected ? "border-accent bg-accent text-accent-foreground" : "border-muted-foreground/50"
                }`}
              >
                {selected && <Check className="size-4" />}
              </span>
              {o.img && <img src={o.img} alt="" className="size-14 rounded-lg object-contain" />}
              <span>{o.text}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ---------------- пропуски з банком слів ---------------- */

/**
 * Речення з пропусками «[___]» та банк слів. Слово можна перетягнути в
 * пропуск або торкнутися слова, а потім пропуску (зручно на телефоні).
 */
export function WordBank({ id, text, words }: { id: string; text: string; words: string[] }) {
  const parts = useMemo(() => text.split("[___]"), [text]);
  const blanks = parts.length - 1;
  const [raw, setRaw] = useLabField(id);
  const filled: string[] = useMemo(() => {
    try {
      const v = JSON.parse(raw) as string[];
      if (Array.isArray(v)) return v;
    } catch {
      /* порожньо */
    }
    return Array(blanks).fill("");
  }, [raw, blanks]);
  const [picked, setPicked] = useState<string | null>(null);

  const put = (i: number, word: string) => {
    const next = filled.slice();
    next[i] = word;
    setRaw(JSON.stringify(next));
    setPicked(null);
  };

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-surface p-4">
      <p className="text-base leading-[2.4]">
        {parts.map((p, i) => (
          <span key={i}>
            {p}
            {i < blanks && (
              <button
                type="button"
                data-docx-keep
                onClick={() => (picked ? put(i, picked) : filled[i] && put(i, ""))}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => put(i, e.dataTransfer.getData("text/plain"))}
                aria-label={filled[i] ? `Пропуск: ${filled[i]} (торкніться, щоб очистити)` : "Порожній пропуск"}
                className={`mx-1 inline-flex min-w-28 items-center justify-center rounded-lg border-2 border-dashed px-3 py-0.5 align-middle font-semibold ${
                  filled[i] ? "border-accent bg-card text-foreground" : picked ? "border-accent bg-accent/10" : "border-muted-foreground/50 bg-card"
                }`}
              >
                <span data-docx-blank>{filled[i] || "\u00A0"}</span>
              </button>
            )}
          </span>
        ))}
      </p>
      <div className="flex flex-wrap gap-2" data-docx-bank>
        {words.map((w) => (
          <button
            key={w}
            type="button"
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/plain", w)}
            onClick={() => setPicked(picked === w ? null : w)}
            className={`rounded-full border-2 px-4 py-1.5 text-base font-medium transition ${
              picked === w ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card hover:bg-muted"
            }`}
          >
            {w}
          </button>
        ))}
      </div>
      <p className="pdf-hide text-xs text-muted-foreground">
        Перетягніть слово в пропуск або торкніться слова, а потім пропуску.
      </p>
    </div>
  );
}

/* ---------------- упорядкування кроків ---------------- */

function shuffled<T>(arr: T[], seed: number): T[] {
  const a = arr.slice();
  let x = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    x = (x * 9301 + 49297) % 233280;
    const j = Math.floor((x / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  // гарантуємо, що порядок не збігається з правильним
  if (a.every((v, i) => v === arr[i]) && a.length > 1) a.push(a.shift()!);
  return a;
}

/** Розставити кроки досліду в правильному порядку (стрілками або перетягуванням) */
export function OrderSteps({ id, steps }: { id: string; steps: string[] }) {
  const [raw, setRaw] = useLabField(id);
  const order: string[] = useMemo(() => {
    try {
      const v = JSON.parse(raw) as string[];
      if (Array.isArray(v) && v.length === steps.length) return v;
    } catch {
      /* перший показ */
    }
    return shuffled(steps, steps.join("").length);
  }, [raw, steps]);
  const dragFrom = useRef<number | null>(null);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= order.length) return;
    const next = order.slice();
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    setRaw(JSON.stringify(next));
  };

  return (
    <ol className="space-y-2">
      {order.map((s, i) => (
        <li
          key={s}
          draggable
          onDragStart={() => (dragFrom.current = i)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => dragFrom.current !== null && move(dragFrom.current, i)}
          className="flex items-center gap-3 rounded-2xl border-2 border-border bg-card px-3 py-2 text-base"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-accent font-bold text-accent-foreground">
            <span data-docx-blank>{raw ? i + 1 : "\u00A0"}</span>
          </span>
          <span className="flex-1">{s}</span>
          <span className="pdf-hide flex gap-1">
            <button type="button" onClick={() => move(i, i - 1)} aria-label="Вище" className="rounded-lg border border-border p-1.5 hover:bg-muted">
              <ArrowUp className="size-4" />
            </button>
            <button type="button" onClick={() => move(i, i + 1)} aria-label="Нижче" className="rounded-lg border border-border p-1.5 hover:bg-muted">
              <ArrowDown className="size-4" />
            </button>
          </span>
        </li>
      ))}
    </ol>
  );
}


export { ReadAloud, NumericKeypad } from "./oop-tools";
