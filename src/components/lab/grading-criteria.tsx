import { useState } from "react";
import { ChevronDown, Scale } from "lucide-react";
import {
  OOP_ASSESSED,
  OOP_GRADING,
  OOP_GRADING_SOURCES,
  OOP_NOT_LOWERING,
  OOP_NOTES,
  GRADING_INDICATORS,
  GRADING_LEVELS,
  GRADING_NOTES,
  GRADING_SOURCE,
} from "@/labs/grading";

/**
 * Спойлер «Критерії оцінювання» — автоматично на початку кожної роботи.
 * Перегляд НЕ вважається підказкою й у PDF не позначається;
 * сам блок у PDF не потрапляє (data-html2canvas-ignore).
 */
export function GradingCriteria() {
  const [open, setOpen] = useState(false);
  return (
    <div data-html2canvas-ignore className="rounded-3xl border border-border bg-card shadow-card">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left sm:px-6"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface text-accent">
          <Scale className="size-5" aria-hidden />
        </span>
        <span className="flex-1">
          <span className="block font-display text-base font-semibold text-foreground">
            Критерії оцінювання
          </span>
          <span className="block text-xs text-muted-foreground">
            12-бальна шкала · за що який бал можна отримати
          </span>
        </span>
        <ChevronDown
          className={`size-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {open && (
        <div className="space-y-4 border-t border-border px-4 pb-5 pt-4 text-sm leading-relaxed text-foreground sm:px-6">
          <div className="grid gap-3 sm:grid-cols-2">
            {GRADING_LEVELS.map((level) => (
              <div key={level.code} className="rounded-2xl border border-border bg-surface p-3.5">
                <p className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold">
                    {level.name} рівень ({level.code})
                  </span>
                  <span className="shrink-0 rounded-full bg-card px-2 py-0.5 text-xs font-bold tabular-nums">
                    {level.range} б.
                  </span>
                </p>
                <p className="mt-1 text-xs italic text-muted-foreground">Учень/учениця {level.official}.</p>
                <ul className="mt-2 space-y-1.5">
                  {level.points.map((p) => (
                    <li key={p.score} className="flex gap-2">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-gradient-accent text-xs font-bold text-accent-foreground">
                        {p.score}
                      </span>
                      <span>{p.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div>
            <p className="font-semibold">Що враховується (показники оцінювання):</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              {GRADING_INDICATORS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>

          <ul className="space-y-1 rounded-2xl bg-surface p-3.5 text-xs text-muted-foreground">
            {GRADING_NOTES.map((t) => (
              <li key={t}>• {t}</li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            Рівні та їх загальні описи — відповідно до: {GRADING_SOURCE}. Розподіл
            балів усередині рівнів — деталізація для лабораторних робіт.
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Критерії для адаптованого варіанта (учні з ООП): замість загальних
 * критеріїв показується таблиця «частина роботи — бали» для рівня підтримки
 * і перелік того, що оцінку не знижує. Тексти — у src/labs/grading.ts.
 */
export function OopGradingCriteria({
  level,
  grading = OOP_GRADING,
}: {
  level: 3 | 4 | 5;
  grading?: typeof OOP_GRADING;
}) {
  const [open, setOpen] = useState(false);
  const g = grading[level];
  const total = g.parts.reduce((s, p) => s + p.max, 0);
  return (
    <div data-html2canvas-ignore data-docx-skip className="rounded-3xl border border-accent/40 bg-card shadow-card">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left sm:px-6"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface text-accent">
          <Scale className="size-5" aria-hidden />
        </span>
        <span className="flex-1">
          <span className="block font-display text-base font-semibold text-foreground">
            Як оцінюється ця робота
          </span>
          <span className="block text-xs text-muted-foreground">
            {g.title} · разом {total} балів · за що які бали
          </span>
        </span>
        <ChevronDown
          className={`size-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {open && (
        <div className="space-y-4 border-t border-border px-4 pb-5 pt-4 text-sm leading-relaxed text-foreground sm:px-6">
          <p className="rounded-2xl bg-surface p-3.5">
            <strong>Твій обсяг роботи:</strong> {g.scope} За виконання цього обсягу можна
            отримати <strong>всі {total} балів</strong>.
          </p>

          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="w-full border-collapse text-left">
              <thead className="bg-surface text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">Частина роботи</th>
                  <th className="px-3 py-2">Що перевіряє вчитель</th>
                  <th className="px-3 py-2 text-center">Бали</th>
                </tr>
              </thead>
              <tbody>
                {g.parts.map((p) => (
                  <tr key={p.id} className="border-t border-border">
                    <td className="px-3 py-2 font-medium">{p.name}</td>
                    <td className="px-3 py-2">{p.what}</td>
                    <td className="px-3 py-2 text-center font-bold tabular-nums">до {p.max}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            <strong>Тест:</strong> {g.testScale}
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-surface p-3.5">
              <p className="font-semibold">Що оцінюється</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {OOP_ASSESSED.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-3.5">
              <p className="font-semibold">Що оцінку НЕ знижує</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {OOP_NOT_LOWERING.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>

          <ul className="space-y-1 rounded-2xl bg-surface p-3.5 text-xs text-muted-foreground">
            {OOP_NOTES.map((t) => (
              <li key={t}>• {t}</li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            Підстави:{" "}
            {OOP_GRADING_SOURCES.map((s, i) => (
              <span key={s.title}>
                {i > 0 && "; "}
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                    {s.title}
                  </a>
                ) : (
                  s.title
                )}
              </span>
            ))}
            . Розподіл балів рекомендований — вчитель може змінити його відповідно до ІПР.
          </p>
        </div>
      )}
    </div>
  );
}
