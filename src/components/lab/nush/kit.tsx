import type { ReactNode } from "react";
import { Cell, HeaderCell, LabTable, Td, Answer } from "../lab-form";
import { Section } from "../lab-shell";

export { ExpIntro, PhotoSection, ModelButton, StopwatchPanel, useStopwatch, jitter, fmt, type G10Variant as NVariant } from "../g10/kit";

/*
 * Спільні частини нових робіт НУШ 10–12 (поглиблений рівень).
 * Бланк роботи — components/lab/nush/<робота>.tsx з пропами variant + media;
 * варіанти: «З приладами», «Симуляція PhET» (де є), «Симуляція (модель)».
 */

export type Col = { id: string; text: string; label?: ReactNode };

/**
 * Таблиця вимірювань: рядки 1…rows, клітинки `${col.id}${n}`.
 * rowLabels — підписи рядків замість номерів.
 */
export function DataTable({ cols, rows, rowHead = "№", rowLabels, idp = "" }: { cols: Col[]; rows: number; rowHead?: string; rowLabels?: ReactNode[]; idp?: string }) {
  return (
    <LabTable>
      <thead>
        <tr>
          <HeaderCell id={`${idp}hn`} text={rowHead}>{rowHead}</HeaderCell>
          {cols.map((c) => (
            <HeaderCell key={c.id} id={`${idp}h_${c.id}`} text={c.text}>{c.label ?? c.text}</HeaderCell>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }, (_, i) => (
          <tr key={i}>
            <Td>{rowLabels?.[i] ?? i + 1}</Td>
            {cols.map((c) => (
              <Td key={c.id}><Cell id={`${c.id}${i + 1}`} type="number" /></Td>
            ))}
          </tr>
        ))}
      </tbody>
    </LabTable>
  );
}

/** ids стовпця таблиці: col("T", 5) → ["T1", …, "T5"] */
export const col = (id: string, n: number) => Array.from({ length: n }, (_, i) => `${id}${i + 1}`);

/** Розділ «Аналіз експерименту та його результатів» із пунктами висновку */
export function Conclusion({ items }: { items: string[] }) {
  return (
    <Section title="Аналіз експерименту та його результатів">
      <p>Проаналізуйте експеримент і його результати. У висновку зазначте:</p>
      {items.map((t, i) => (
        <div key={i} className="space-y-2">
          <p>{i + 1}) {t}</p>
          <Answer id={`v${i + 1}`} rows={3} />
        </div>
      ))}
    </Section>
  );
}

/** Покажчик приладу для моделей: цифрове табло */
export function Display({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-1.5 font-mono text-green-300">
      <span className="font-sans text-xs text-slate-300">{label}</span>
      <span className="text-lg font-bold">{value}</span>
      <span className="text-sm">{unit}</span>
    </span>
  );
}

/** Вибір значення кнопками (для моделей) */
export function Pick<T extends string | number>({ label, value, options, onChange, disabled }: { label: string; value: T; options: { v: T; t: string }[]; onChange: (v: T) => void; disabled?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-sm">
      <span className="mr-1">{label}</span>
      {options.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          disabled={disabled}
          aria-pressed={o.v === value}
          onClick={() => onChange(o.v)}
          className="rounded-lg border-2 border-slate-500 px-2.5 py-1 font-medium disabled:opacity-40 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white"
        >
          {o.t}
        </button>
      ))}
    </div>
  );
}

/** Повзунок для моделей */
export function Slider({ label, value, min, max, step, onChange, show, disabled }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; show?: string; disabled?: boolean }) {
  return (
    <label className="flex flex-wrap items-center gap-2 text-sm">
      {label}
      <input type="range" min={min} max={max} step={step} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} className="w-56" />
      {show && <span className="font-mono">{show}</span>}
    </label>
  );
}

export const phetUrl = (slug: string, screen?: string) =>
  `https://phet.colorado.edu/sims/html/${slug}/latest/${slug}_all.html?locale=uk${screen ? `&screens=${screen}` : ""}`;
