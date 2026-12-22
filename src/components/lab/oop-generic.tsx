import type { ReactNode } from "react";
import { LabForm, Need, StudentBlock, Cell, LabTable, HeaderCell, Td } from "./lab-form";
import { Section } from "./lab-shell";
import { Choice, WordBank } from "./oop";
import type { TestQuestion } from "./oop-test";
import type { GhostItem } from "./block-builder";
import {
  byVariant, OopExample, OopFree, OopIntro, OopMedia, OopScheme, OopSelf, OopTestSection,
  oopSheet, useLv, type Lv, type OopVariant,
} from "./oop-kit";
import { makeOopGrading } from "@/labs/grading";

/*
 * Адаптований бланк для учнів з ООП, описаний даними (для 9–11 класів).
 * Структура та сама, що в ручних бланках 7–8 класів (oop-kit):
 * «Що ми робимо» (кроки; рівень 5 — розставити по порядку) → експеримент
 * (порада для варіанта + відео/симуляція/модель + таблиця) → обчислення за
 * прикладом (рівень 5 — з дорослим) → схема з блоків → тест → висновок
 * (банк слів / вибір) → самооцінка; критерії ООП на 12 балів.
 * Кількість рядків таблиці, кроків обчислення й питань тесту залежить від рівня.
 */

type PerLv<T> = Partial<Record<Lv, T>> & { 3: T };
const pick = <T,>(m: PerLv<T>, lv: Lv): T => (lv === 5 ? (m[5] ?? m[4] ?? m[3]) : lv === 4 ? (m[4] ?? m[3]) : m[3]);

export interface OopWork {
  /** Коротка назва для звіту */
  sheet: string;
  /** Що вимірюють (для критеріїв) і що обчислюють */
  grading: { data: string; calc: string };
  intro: ReactNode;
  steps: string[];
  steps5?: string[];
  table?: {
    /** Підпис першого стовпця (рядки) */
    rowHead: string;
    rows: PerLv<string[]>;
    /** Виміряні стовпці: id (до нього додається номер рядка) і підпис */
    cols: { id: string; label: string }[];
  };
  /** Окремі величини поза таблицею (напр. атмосферний тиск) */
  values?: { id: string; label: string; unit?: string; lv?: Lv[] }[];
  calc: {
    example: string;
    /** Кроки обчислення: perRow — для кожного рядка таблиці */
    steps: { id: string; label: string; unit?: string; perRow?: boolean; lv?: Lv[] }[];
    /** Що робить учень рівня 5 разом із дорослим */
    lv5?: string;
  };
  compare?: { question: string; options: string[] };
  scheme: {
    blocks: PerLv<string[]>;
    names?: Record<string, string>;
    labels: string[];
    ghost?: GhostItem[];
  };
  tests: { 3: TestQuestion[]; 4: TestQuestion[]; 5: TestQuestion[] };
  /** Питання, що залежить від варіанта (рівні 3–4) */
  variantQ?: (lv: Lv) => Partial<Record<OopVariant | "other", TestQuestion>>;
  conclusion: {
    words: { text: string; words: string[]; lv?: Lv[] }[];
    /** Рівень 5: вибір відповіді */
    choices: { question: string; options: string[] }[];
    /** Поле «моє значення …» для рівнів 3–4 */
    value?: { label: string; unit?: string };
  };
  self?: string[];
}

const inLv = (lv: Lv, list?: Lv[]) => !list || list.includes(lv);

export function OopGeneric({ work, variant, media }: { work: OopWork; variant: OopVariant; media?: ReactNode }) {
  const lv = useLv();
  const rows = work.table ? pick(work.table.rows, lv) : [];
  const rowIds = rows.map((_, i) => i + 1);
  const grading = makeOopGrading(work.grading, {
    3: "Повний набір дослідів, обчислення за кроками, тест із 5 питань, схема, висновок із пропусками.",
    4: "Скорочений набір дослідів, обчислення за прикладом, тест із 4 питань, схема за зразком, банк слів.",
    5: "Мінімум дослідів з дорослим, тест із 3 питань, схема за зразком, вибір відповіді.",
  });

  const measureIds = [
    ...(work.values ?? []).filter((v) => inLv(lv, v.lv)).map((v) => v.id),
    ...(work.table ? work.table.cols.flatMap((c) => rowIds.map((r) => `${c.id}${r}`)) : []),
  ];
  const calcSteps = work.calc.steps.filter((s) => inLv(lv, s.lv) && (lv < 5 || s.lv?.includes(5)));
  const calcIds = calcSteps.flatMap((s) => (s.perRow ? rowIds.map((r) => `${s.id}${r}`) : [s.id]));
  const tests = [...work.tests[lv], ...(lv < 5 && work.variantQ ? byVariant(variant, work.variantQ(lv)) : [])];
  const words = work.conclusion.words.filter((w) => inLv(lv, w.lv));

  return (
    <LabForm sheetName={oopSheet(work.sheet, variant)} oopGrading={grading}>
      <StudentBlock />

      <OopIntro steps={work.steps} steps5={work.steps5}>
        <p>{work.intro}</p>
      </OopIntro>

      <Section title="Експеримент">
        <Need ids={measureIds} text="Запишіть результати вимірювань." />
        <OopMedia variant={variant} media={media} />
        {(work.values ?? []).filter((v) => inLv(lv, v.lv)).map((v) => (
          <p key={v.id}>{v.label} = <Cell id={v.id} />{v.unit ? ` ${v.unit}` : ""}</p>
        ))}
        {work.table && (
          <LabTable>
            <thead>
              <tr>
                {[work.table.rowHead, ...work.table.cols.map((c) => c.label)].map((h, i) => (
                  <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r}>
                  <Td>{r}</Td>
                  {work.table!.cols.map((c) => <Td key={c.id}><Cell id={`${c.id}${i + 1}`} /></Td>)}
                </tr>
              ))}
            </tbody>
          </LabTable>
        )}
      </Section>

      <Section title="Обчислення">
        <Need ids={calcIds.length ? calcIds : ["oop_cmp"]} text="Виконайте кроки обчислень." />
        {lv < 5 ? <OopExample>{work.calc.example}</OopExample> : <p>{work.calc.lv5 ?? "Рахуйте разом із дорослим."}</p>}
        {calcSteps.map((s, k) =>
          s.perRow ? (
            <div key={s.id} className="space-y-1">
              <p>Крок {k + 1}. {s.label}</p>
              {rows.map((r, i) => (
                <p key={r} className="pl-4">{r}: <Cell id={`${s.id}${i + 1}`} />{s.unit ? ` ${s.unit}` : ""}</p>
              ))}
            </div>
          ) : (
            <p key={s.id}>Крок {k + 1}. {s.label} = <Cell id={s.id} />{s.unit ? ` ${s.unit}` : ""}</p>
          ),
        )}
        {work.compare && <Choice id="oop_cmp" question={work.compare.question} options={work.compare.options} />}
      </Section>

      <OopScheme
        variant={variant}
        blocks={{ 3: work.scheme.blocks[3], 4: pick(work.scheme.blocks, 4), 5: pick(work.scheme.blocks, 5) }}
        blockNames={work.scheme.names}
        labels={work.scheme.labels}
        ghost={work.scheme.ghost}
      />

      <OopTestSection questions={tests} />

      <Section title="Висновок">
        <Need
          ids={lv === 5 ? work.conclusion.choices.map((_, i) => `oop_c${i + 1}`) : words.map((_, i) => `oop_c${i + 1}`)}
          text="Заповніть висновок."
        />
        {lv < 5 ? (
          <>
            {words.map((w, i) => (
              <WordBank key={w.text} id={`oop_c${i + 1}`} text={w.text} words={lv === 3 ? w.words : w.words.slice(0, 2)} />
            ))}
            {work.conclusion.value && (
              <p>{work.conclusion.value.label} = <Cell id="oop_c_val" />{work.conclusion.value.unit ? ` ${work.conclusion.value.unit}` : ""}</p>
            )}
            <OopFree />
          </>
        ) : (
          work.conclusion.choices.map((c, i) => <Choice key={c.question} id={`oop_c${i + 1}`} question={c.question} options={c.options} />)
        )}
      </Section>

      <OopSelf best={work.self} />
    </LabForm>
  );
}
