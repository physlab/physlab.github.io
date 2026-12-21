import type { ReactNode } from "react";
import { LabForm, Need, StudentBlock, Cell, LabTable, HeaderCell, Td } from "./lab-form";
import { Section } from "./lab-shell";
import { Choice, WordBank } from "./oop";
import type { TestQuestion } from "./oop-test";
import type { GhostItem } from "./block-builder";
import {
  OopExample, OopFree, OopIntro, OopMedia, OopScheme, OopSelf, OopTestSection,
  oopSheet, tq, useLv, type Lv, type OopVariant,
} from "./oop-kit";
import { makeOopGrading } from "@/labs/grading";

/*
 * Лабораторна робота № 9 (7 клас), варіант 3 (симуляція PhET «Buoyancy»):
 * адаптований бланк. Тут тіло зважують датчиком сили, а не пружиною з лінійкою,
 * тому бланк окремий від OopHydrostatic.
 */

const GRADING = makeOopGrading(
  { data: "записано сили в повітрі й у воді", calc: "маса тіла й сила Архімеда" },
  {
    3: "2 тіла: сили F₁ і F₂, маса й сила Архімеда, тест із 5 питань, схема, висновок із пропусками.",
    4: "1 тіло: сили F₁ і F₂, маса й сила Архімеда за прикладом, тест із 4 питань, схема за зразком, банк слів.",
    5: "1 тіло: сили в повітрі й у воді з дорослим, тест із 3 питань, схема за зразком, вибір відповіді.",
  },
);

function tests(lv: Lv): TestQuestion[] {
  if (lv === 5)
    return [
      tq("У воді тіло здається…", [{ text: "легшим", emoji: "🪶" }, { text: "важчим", emoji: "🏋️" }], 0, "Вода виштовхує тіло.", "У воді тіло легше."),
      tq("Вода штовхає тіло…", [{ text: "угору", emoji: "⬆️" }, { text: "униз", emoji: "⬇️" }], 0, "Згадайте м’яч у басейні.", "Угору."),
      tq("Чим міряють силу?", [{ text: "датчиком сили", emoji: "🔩" }, { text: "лінійкою", emoji: "📏" }], 0, "Він показує ньютони.", "Датчиком сили (динамометром)."),
    ];
  if (lv === 4)
    return [
      tq("Яка сила виштовхує тіло з води?", ["Архімеда", "тертя", "пружності"], 0, "Її відкрив давньогрецький вчений.", "Сила Архімеда."),
      tq("Як знайти силу Архімеда?", ["F₁ − F₂", "F₁ + F₂", "F₁ · F₂"], 0, "У повітрі мінус у воді.", "F = F₁ − F₂."),
      tq("F₁ = 5 Н. Маса тіла?", ["0,5 кг", "50 кг", "5 кг"], 0, "Силу поділіть на 10.", "5 : 10 = 0,5 кг."),
      tq("Як занурити тіло в симуляції?", ["перетягнути його у воду", "натиснути «Стоп»", "ніяк"], 0, "Тіло можна тягнути.", "Перетягуємо тіло у воду."),
    ];
  return [
    tq("Сила Архімеда напрямлена…", ["угору", "униз", "убік", "ніяк"], 0, "Вона виштовхує тіло.", "Угору."),
    tq("Як знайти силу Архімеда?", ["F₁ + F₂", "F₁ − F₂", "F₁ : F₂", "F₂ − F₁"], 1, "У повітрі мінус у воді.", "F = F₁ − F₂."),
    tq("Як знайти масу тіла?", ["m = F₁ : 10", "m = F₁ · 10", "m = F₂ : 10", "m = F₁ − F₂"], 0, "У повітрі сила дорівнює вазі.", "m = F₁ : g, g ≈ 10 Н/кг."),
    tq("F₁ = 8 Н, F₂ = 6 Н. Сила Архімеда?", ["2 Н", "14 Н", "48 Н", "1,3 Н"], 0, "8 − 6.", "2 Н."),
    tq("Тіло в симуляції не має торкатися…", ["дна", "повітря", "екрана", "води"], 0, "Інакше дно підтримує тіло.", "Дна й стінок."),
  ];
}

const GHOST: GhostItem[] = [
  { t: "stand", x: 130, y: 215, r: 0, s: 1 },
  { t: "dynamometer", x: 175, y: 150, r: 0, s: 0.8 },
  { t: "body", x: 175, y: 260, r: 0, s: 1 },
  { t: "beaker", x: 175, y: 260, r: 0, s: 1.2 },
];

export function OopHydroForce({ variant, media }: { variant: OopVariant; media?: ReactNode }) {
  const lv = useLv();
  const bodies = lv === 3 ? [1, 2] : [1];
  const ids = (p: string) => bodies.map((n) => `${p}${n}`);

  return (
    <LabForm sheetName={oopSheet("Гідростатичне зважування", variant)} oopGrading={GRADING}>
      <StudentBlock />

      <OopIntro
        steps={[
          "Підвісьте тіло на датчику сили над водою. Прочитайте F₁.",
          "Повністю занурте тіло у воду. Прочитайте F₂.",
          "Знайдіть масу тіла й силу Архімеда.",
        ]}
        steps5={["Підвісити тіло над водою", "Прочитати F₁", "Занурити тіло у воду", "Прочитати F₂"]}
      >
        <p>
          Ми зважуємо тіло в повітрі й у воді. У воді тіло легше, бо вода виштовхує його вгору. Це{" "}
          <strong>сила Архімеда</strong>.
        </p>
      </OopIntro>

      <Section title="Експеримент">
        <Need ids={[...ids("F1_"), ...ids("F2_")]} text="Запишіть сили в повітрі й у воді." />
        <OopMedia variant={variant} media={media} />
        <LabTable>
          <thead>
            <tr>{["Тіло", "У повітрі F₁, Н", "У воді F₂, Н"].map((h, i) => <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>)}</tr>
          </thead>
          <tbody>
            {bodies.map((n) => (
              <tr key={n}><Td>{n}</Td><Td><Cell id={`F1_${n}`} /></Td><Td><Cell id={`F2_${n}`} /></Td></tr>
            ))}
          </tbody>
        </LabTable>
      </Section>

      <Section title="Обчислення">
        <Need ids={lv === 5 ? ["oop_cmp"] : [...ids("Fa"), ...ids("m")]} text="Виконайте кроки обчислень." />
        {lv < 5 ? <OopExample>F₁ = 5 Н, F₂ = 3 Н. Сила Архімеда 5 − 3 = 2 Н. Маса 5 : 10 = 0,5 кг.</OopExample> : <p>Порівняйте сили разом із дорослим.</p>}
        {lv < 5 && bodies.map((n) => (
          <div key={n} className="space-y-1">
            <p><strong>Тіло {n}</strong></p>
            <p>Крок 1. Сила Архімеда F = F₁ − F₂ = <Cell id={`Fa${n}`} /> Н</p>
            <p>Крок 2. Маса m = F₁ : 10 = <Cell id={`m${n}`} /> кг</p>
          </div>
        ))}
        <Choice id="oop_cmp" question="У воді датчик показує…" options={["менше", "більше", "те саме"]} />
      </Section>

      <OopScheme
        variant={variant}
        blocks={{ 3: ["stand", "dynamometer", "body", "beaker", "arrow"], 4: ["stand", "dynamometer", "body", "beaker"], 5: ["dynamometer", "body", "beaker"] }}
        blockNames={{ dynamometer: "Датчик сили", beaker: "Резервуар з водою", arrow: "Сила Архімеда" }}
        labels={["датчик сили", "тіло", "вода", "сила Архімеда"]}
        ghost={GHOST}
      />

      <OopTestSection questions={tests(lv)} />

      <Section title="Висновок">
        <Need ids={["oop_c1", "oop_c2"]} text="Заповніть висновок." />
        {lv < 5 ? (
          <>
            <WordBank id="oop_c1" text="У воді на тіло діє сила [___], напрямлена вгору." words={lv === 3 ? ["Архімеда", "тертя", "пружності"] : ["Архімеда", "тертя"]} />
            <WordBank id="oop_c2" text="Тому у воді тіло здається [___]." words={["легшим", "важчим"]} />
            <OopFree />
          </>
        ) : (
          <>
            <Choice id="oop_c1" question="У воді тіло…" options={["легше", "важче"]} />
            <Choice id="oop_c2" question="Вода штовхає тіло…" options={["угору", "униз"]} />
          </>
        )}
      </Section>

      <OopSelf />
    </LabForm>
  );
}
