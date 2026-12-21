import type { ReactNode } from "react";
import { LabForm, Need, StudentBlock, Cell, LabTable, HeaderCell, Td } from "./lab-form";
import { Section } from "./lab-shell";
import { Choice, WordBank } from "./oop";
import type { TestQuestion } from "./oop-test";
import type { GhostItem } from "./block-builder";
import {
  byVariant, OopExample, OopFree, OopIntro, OopMedia, OopScheme, OopSelf, OopTestSection,
  oopSheet, tq, useLv, type Lv, type OopVariant,
} from "./oop-kit";
import { makeOopGrading } from "@/labs/grading";

/* Лабораторна робота № 7 (7 клас) «Коефіцієнт тертя ковзання» — адаптований бланк для всіх варіантів. */

const GRADING = makeOopGrading(
  { data: "записано силу тертя й вагу для кожного досліду", calc: "коефіцієнт тертя μ = F : N" },
  {
    3: "3 досліди (0, 1, 2 тягарці), коефіцієнт тертя, тест із 5 питань, схема, висновок із пропусками.",
    4: "2 досліди, коефіцієнт тертя за прикладом, тест із 4 питань, схема за зразком, банк слів.",
    5: "2 досліди з дорослим, порівняння сил тертя, тест із 3 питань, схема за зразком, вибір відповіді.",
  },
);

function tests(v: OopVariant, lv: Lv): TestQuestion[] {
  if (lv === 5)
    return [
      tq("Брусок тягнуть по столу. Що заважає руху?", [{ text: "тертя", emoji: "🧱" }, { text: "світло", emoji: "💡" }], 0, "Згадайте назву роботи.", "Руху заважає сила тертя."),
      tq("На брусок поклали тягарець. Тягнути…", [{ text: "важче", emoji: "💪" }, { text: "легше", emoji: "🪶" }], 0, "Згадайте дослід 2.", "Тягнути стало важче."),
      tq("Чим міряють силу?", [{ text: "динамометром", emoji: "🔩" }, { text: "лінійкою", emoji: "📏" }], 0, "У нього є пружина.", "Силу міряють динамометром."),
    ];
  const n = lv === 3 ? 4 : 3;
  const cut = <T,>(a: T[]) => a.slice(0, n);
  const varQ = byVariant(v, {
    instruments: tq("Як тягнути брусок?", cut(["рівномірно й горизонтально", "ривками", "угору", "дуже швидко"]), 0, "Лише тоді динамометр показує силу тертя.", "Рівномірно й горизонтально."),
    video: tq("Коли зчитувати показ динамометра у відео?", cut(["коли брусок рухається рівномірно", "коли брусок стоїть", "на початку ривка", "коли відео скінчилося"]), 0, "Сила має бути сталою.", "Під час рівномірного руху."),
    other: tq("Коли в симуляції прикладена сила дорівнює силі тертя?", cut(["коли рух рівномірний", "коли предмет стоїть", "коли сила найбільша", "ніколи"]), 0, "Сума сил тоді нуль.", "Під час рівномірного руху."),
  });
  if (lv === 4)
    return [
      tq("Яка сила заважає бруску ковзати?", ["тертя", "Архімеда", "пружності"], 0, "Згадайте назву роботи.", "Сила тертя."),
      tq("Як знайти коефіцієнт тертя?", ["μ = F : N", "μ = F · N", "μ = F + N"], 0, "Силу тертя поділіть на вагу.", "μ = F : N."),
      tq("F = 1 Н, N = 4 Н. μ = ?", ["0,25", "4", "5"], 0, "1 : 4.", "μ = 0,25."),
      ...varQ,
    ];
  return [
    tq("Сила тертя ковзання напрямлена…", ["у бік руху", "проти руху", "угору", "униз"], 1, "Вона заважає руху.", "Проти руху."),
    tq("Як знайти коефіцієнт тертя?", ["μ = F · N", "μ = N : F", "μ = F : N", "μ = F − N"], 2, "Силу тертя поділіть на вагу.", "μ = F : N."),
    tq("Додали тягарці. Сила тертя…", ["зменшилась", "збільшилась", "не змінилась", "зникла"], 1, "Брусок сильніше притискається.", "Сила тертя збільшилась."),
    tq("F = 0,6 Н, N = 3 Н. μ = ?", ["0,2", "5", "1,8", "3,6"], 0, "0,6 : 3.", "μ = 0,2."),
    ...varQ,
  ];
}

const GHOST: GhostItem[] = [
  { t: "board", x: 300, y: 270, r: 0, s: 1 },
  { t: "box", x: 230, y: 245, r: 0, s: 1.2 },
  { t: "dynamometer", x: 330, y: 245, r: -90, s: 1 },
];

export function OopFriction({ variant, media }: { variant: OopVariant; media?: ReactNode }) {
  const lv = useLv();
  const sim = variant === "simulation";
  const thing = sim ? "предмет" : "брусок";
  const trials = lv === 3 ? [0, 1, 2] : [0, 1];
  const label = (k: number) => (sim ? (k === 0 ? "1 предмет" : `${k + 1} предмети`) : k === 0 ? "брусок" : `брусок + ${k} тяг.`);
  const ids = (p: string) => trials.map((k) => `${p}${k + 1}`);

  return (
    <LabForm sheetName={oopSheet("Тертя ковзання", variant)} oopGrading={GRADING}>
      <StudentBlock />

      <OopIntro
        steps={[
          `Дізнайтеся вагу: ${sim ? "N = m · 10" : "підвісьте брусок до динамометра"}.`,
          `Тягніть ${thing} рівномірно.`,
          "Прочитайте силу тертя F.",
          `${sim ? "Додайте ще предмет" : "Покладіть тягарець"} і повторіть.`,
        ]}
        steps5={["Дізнатися вагу", `Тягнути ${thing} рівномірно`, "Прочитати силу", "Додати тягарець"]}
      >
        <p>
          Ми тягнемо {thing} по {sim ? "підлозі" : "дошці"}. Міряємо <strong>силу тертя F</strong> і{" "}
          <strong>вагу N</strong>. Потім знаходимо коефіцієнт тертя μ.
        </p>
      </OopIntro>

      <Section title="Експеримент">
        <Need ids={[...ids("F"), ...ids("N")]} text="Запишіть силу тертя й вагу для кожного досліду." />
        <OopMedia variant={variant} media={media} />
        <LabTable>
          <thead>
            <tr>{["Дослід", "Що тягнемо", "Сила тертя F, Н", "Вага N, Н"].map((h, i) => <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>)}</tr>
          </thead>
          <tbody>
            {trials.map((k) => (
              <tr key={k}><Td>{k + 1}</Td><Td>{label(k)}</Td><Td><Cell id={`F${k + 1}`} /></Td><Td><Cell id={`N${k + 1}`} /></Td></tr>
            ))}
          </tbody>
        </LabTable>
      </Section>

      <Section title="Обчислення">
        <Need ids={lv === 5 ? ["oop_cmp"] : ids("mu")} text="Обчисліть коефіцієнт тертя." />
        {lv < 5 ? <OopExample>F = 1 Н, N = 4 Н. μ = 1 : 4 = 0,25.</OopExample> : <p>Порівняйте сили тертя разом із дорослим.</p>}
        {lv < 5 && trials.map((k) => (
          <p key={k}>Дослід {k + 1}: μ = F : N = <Cell id={`mu${k + 1}`} /></p>
        ))}
        <Choice id="oop_cmp" question={lv < 5 ? "Числа μ у дослідах…" : "Сила тертя з тягарцем…"} options={lv < 5 ? ["майже однакові", "дуже різні"] : ["більша", "менша"]} />
      </Section>

      <OopScheme
        variant={variant}
        blocks={{ 3: ["board", "box", "weight", "dynamometer", "arrow"], 4: ["board", "box", "weight", "dynamometer"], 5: ["board", "box", "dynamometer"] }}
        blockNames={{ box: sim ? "Предмет" : "Брусок", arrow: "Напрям руху" }}
        labels={sim ? ["предмет", "сила", "тертя", "підлога"] : ["брусок", "динамометр", "дошка", "тягарець"]}
        ghost={GHOST}
      />

      <OopTestSection questions={tests(variant, lv)} />

      <Section title="Висновок">
        <Need ids={lv === 5 ? ["oop_c1", "oop_c2"] : ["oop_c1", "oop_c2", "oop_c_mu"]} text="Заповніть висновок." />
        {lv < 5 ? (
          <>
            <WordBank id="oop_c1" text="Чим більша вага, тим [___] сила тертя." words={["більша", "менша"]} />
            <WordBank id="oop_c2" text="Коефіцієнт тертя від ваги [___]." words={lv === 3 ? ["майже не залежить", "сильно залежить", "не знаю"] : ["майже не залежить", "сильно залежить"]} />
            <p>Коефіцієнт тертя μ ≈ <Cell id="oop_c_mu" />.</p>
            <OopFree />
          </>
        ) : (
          <>
            <Choice id="oop_c1" question="З тягарцем тягнути…" options={["важче", "легше"]} />
            <Choice id="oop_c2" question="Силу міряють…" options={["динамометром", "лінійкою"]} />
          </>
        )}
      </Section>

      <OopSelf />
    </LabForm>
  );
}
