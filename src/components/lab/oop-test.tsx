import { useMemo, useState } from "react";
import { Check, CircleCheck, CircleX } from "lucide-react";
import { useLabField } from "./lab-form";

/* ================================================================== */
/*  Тест для адаптованого варіанта (ООП)                               */
/*                                                                    */
/*    <OopTest id="test" questions={[{                                 */
/*      q: "Яким приладом вимірюють час?",                             */
/*      options: [{ text: "секундомір", emoji: "⏱️" }, "стрічка"],     */
/*      correct: 0,                                                    */
/*      hint: "Подумайте, що вмикають і зупиняють.",                  */
/*      explain: "Час вимірюють секундоміром.",                        */
/*    }]} />                                                           */
/*                                                                    */
/*  Складність задає вчитель кількістю питань і варіантів відповіді    */
/*  (див. oop-average-speed.tsx — таблиця за рівнями 3, 4, 5).        */
/*  Учень відповідає, натискає «Перевірити» і бачить ✓ / ✗.            */
/*  Повторні перевірки дозволені: у PDF записується підсумок і кількість */
/*  перевірок (вчитель бачить, де була потрібна допомога).             */
/* ================================================================== */

export type TestOption = string | { text: string; emoji?: string };

export type TestQuestion = {
  q: string;
  options: TestOption[];
  /** Індекс правильної відповіді */
  correct: number;
  /** Підказка, коли відповідь неправильна (правильну відповідь не розкриває) */
  hint?: string;
  /** Пояснення, яке з'являється, коли відповідь правильна */
  explain?: string;
};

type Snapshot = { snap: number[]; n: number };

function parseArr(raw: string, len: number): number[] {
  try {
    const v = JSON.parse(raw) as number[];
    if (Array.isArray(v) && v.length === len) return v;
  } catch {
    /* порожньо */
  }
  return Array(len).fill(-1);
}

function parseSnap(raw: string, len: number): Snapshot {
  try {
    const v = JSON.parse(raw) as Snapshot;
    if (v && Array.isArray(v.snap) && v.snap.length === len) return v;
  } catch {
    /* ще не перевіряли */
  }
  return { snap: Array(len).fill(-1), n: 0 };
}

export function OopTest({
  id,
  questions,
}: {
  id: string;
  questions: TestQuestion[];
}) {
  const len = questions.length;
  const [rawA, setRawA] = useLabField(`${id}_a`);
  const [rawC, setRawC] = useLabField(`${id}_c`);
  // Підсумок для звіту (потрапляє в таблицю відповідей на бекенд)
  const [, setSummary] = useLabField(`${id}_result`);
  const answers = useMemo(() => parseArr(rawA, len), [rawA, len]);
  const checked = useMemo(() => parseSnap(rawC, len), [rawC, len]);
  const [empty, setEmpty] = useState(false);

  const answeredAll = answers.every((a) => a >= 0);
  const score = checked.snap.reduce(
    (s, a, i) => s + (a === questions[i].correct ? 1 : 0),
    0,
  );
  // Знак показуємо, лише якщо відповідь не змінено після перевірки
  const mark = (i: number): "ok" | "bad" | null =>
    checked.n > 0 && checked.snap[i] >= 0 && checked.snap[i] === answers[i]
      ? answers[i] === questions[i].correct
        ? "ok"
        : "bad"
      : null;
  const stale = checked.n > 0 && answers.some((a, i) => a !== checked.snap[i]);

  const choose = (qi: number, oi: number) => {
    const next = answers.slice();
    next[qi] = next[qi] === oi ? -1 : oi;
    setRawA(JSON.stringify(next));
    setEmpty(false);
  };

  const check = () => {
    if (!answers.some((a) => a >= 0)) {
      setEmpty(true);
      return;
    }
    const n = checked.n + 1;
    setRawC(JSON.stringify({ snap: answers, n } satisfies Snapshot));
    const sc = answers.reduce(
      (s, a, i) => s + (a === questions[i].correct ? 1 : 0),
      0,
    );
    setSummary(`${sc} з ${len}; перевірок: ${n}`);
    setEmpty(false);
  };

  return (
    <div className="space-y-5">
      {questions.map((qu, qi) => {
        const opts = qu.options.map((o) =>
          typeof o === "string" ? { text: o } : o,
        );
        const m = mark(qi);
        return (
          <fieldset
            key={qi}
            className={`pdf-keep space-y-2 rounded-2xl border-2 p-3 sm:p-4 ${
              m === "ok"
                ? "border-emerald-500/70"
                : m === "bad"
                  ? "border-amber-500/70"
                  : "border-border"
            }`}
          >
            <legend className="px-1 font-semibold text-foreground">
              {qi + 1}. {qu.q}
            </legend>
            <div
              className={`grid gap-2 ${opts.length > 2 ? "sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}
            >
              {opts.map((o, oi) => {
                const selected = answers[qi] === oi;
                return (
                  <button
                    key={oi}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => choose(qi, oi)}
                    className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base transition ${
                      selected
                        ? "border-accent bg-accent/10 font-semibold"
                        : "border-border bg-card hover:bg-muted"
                    }`}
                  >
                    <span
                      data-docx-box
                      className={`flex size-6 shrink-0 items-center justify-center rounded-md border-2 ${
                        selected
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-muted-foreground/50"
                      }`}
                    >
                      {selected && <Check className="size-4" />}
                    </span>
                    {o.emoji && (
                      <span className="text-3xl leading-none" aria-hidden>
                        {o.emoji}
                      </span>
                    )}
                    <span>{o.text}</span>
                  </button>
                );
              })}
            </div>
            {m && (
              <p
                role="status"
                data-docx-skip
                className={`flex items-start gap-2 rounded-xl px-3 py-2 text-sm font-medium ${
                  m === "ok"
                    ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100"
                    : "bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100"
                }`}
              >
                {m === "ok" ? (
                  <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
                ) : (
                  <CircleX className="mt-0.5 size-5 shrink-0" aria-hidden />
                )}
                <span>
                  {m === "ok"
                    ? `Правильно!${qu.explain ? ` ${qu.explain}` : ""}`
                    : `Ще не так. ${qu.hint ?? "Прочитайте питання ще раз і спробуйте інакше."}`}
                </span>
              </p>
            )}
          </fieldset>
        );
      })}

      <div data-docx-skip className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={check}
          data-html2canvas-ignore
          className="rounded-full bg-gradient-accent px-7 py-3 text-base font-semibold text-accent-foreground shadow-lift transition-transform hover:-translate-y-0.5"
        >
          {checked.n ? "Перевірити ще раз" : "Перевірити тест"}
        </button>
        {empty && (
          <span
            data-html2canvas-ignore
            role="alert"
            className="text-sm text-destructive"
          >
            Спочатку оберіть хоча б одну відповідь.
          </span>
        )}
        {!empty && !answeredAll && checked.n === 0 && (
          <span
            data-html2canvas-ignore
            className="text-sm text-muted-foreground"
          >
            Можна перевіряти й частину відповідей.
          </span>
        )}
      </div>

      {/* Підсумок потрапляє в PDF: вчитель бачить результат і кількість перевірок */}
      <p
        data-docx-skip
        className="pdf-keep rounded-2xl bg-surface px-4 py-3 text-base font-semibold"
      >
        {checked.n === 0
          ? "Тест ще не перевірено."
          : `Результат тесту: ${score} з ${len} · перевірок: ${checked.n}${stale ? " (відповіді змінено після перевірки)" : ""}`}
      </p>
    </div>
  );
}
