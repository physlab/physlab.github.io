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

/* Лабораторна робота № 2 (7 клас) — адаптований бланк для всіх варіантів. */

const GRADING = makeOopGrading(
  { data: "записано кількість обертів і час", calc: "період і обертова частота (рівень 3 — ще й швидкість)" },
  {
    3: "2 досліди, період, частота й швидкість, тест із 5 питань, схема, висновок із пропусками.",
    4: "2 досліди, період і частота за прикладом, тест із 4 питань, схема за зразком, банк слів.",
    5: "1 дослід, період із дорослим, тест із 3 питань, схема за зразком, вибір відповіді.",
  },
);

function tests(v: OopVariant, lv: Lv): TestQuestion[] {
  if (lv === 5)
    return [
      tq("Колесо крутиться по…", [{ text: "колу", emoji: "⭕" }, { text: "прямій", emoji: "➖" }], 0, "Подивіться на рух тіла.", "Тіло рухається по колу."),
      tq("Чим міряють час?", [{ text: "лінійкою", emoji: "📏" }, { text: "секундоміром", emoji: "⏱️" }, { text: "терезами", emoji: "⚖️" }], 1, "Він рахує секунди.", "Час міряють секундоміром."),
      tq("Один оберт — тіло…", [{ text: "повернулося на місце", emoji: "↩️" }, { text: "зупинилося", emoji: "✋" }], 0, "Згадайте, як ви рахували оберти.", "Оберт — тіло повернулося в ту саму точку."),
    ];
  const varQ = byVariant(v, {
    instruments: tq("Як рахувати оберти точніше?", lv === 3 ? ["рахувати 1 оберт", "рахувати 10–20 обертів", "не рахувати", "рахувати пів оберту"] : ["рахувати 1 оберт", "рахувати 10–20 обертів", "не рахувати"], 1, "Чим більше обертів, тим менше впливає запізнення.", "Краще рахувати 10–20 обертів."),
    video: tq("Як точніше прочитати час у відео?", lv === 3 ? ["дивитися швидко", "поставити відео на паузу", "закрити відео", "вимкнути звук"] : ["дивитися швидко", "поставити відео на паузу", "закрити відео"], 1, "Пауза зупиняє кадр.", "На паузі число видно чітко."),
    other: tq("Що в симуляції рухається по колу?", lv === 3 ? ["Сонце", "планета", "зорі", "нічого"] : ["Сонце", "планета", "нічого"], 1, "Вона обертається навколо Сонця.", "Планета рухається по колу навколо Сонця."),
  });
  if (lv === 4)
    return [
      tq("Період — це час…", ["одного оберту", "усього досліду", "зупинки"], 0, "Одне повне коло.", "Період — час одного оберту."),
      tq("Як знайти період?", ["T = t · N", "T = t : N", "T = t + N"], 1, "Час поділіть на кількість обертів.", "T = t : N."),
      tq("t = 20 с, N = 10. T = ?", ["2 с", "10 с", "200 с"], 0, "20 : 10.", "T = 2 с."),
      ...varQ,
    ];
  return [
    tq("Період — це…", ["кількість обертів", "час одного оберту", "радіус кола", "швидкість"], 1, "Одне повне коло.", "Період — час одного оберту."),
    tq("Як знайти період?", ["T = t · N", "T = N : t", "T = t : N", "T = t + N"], 2, "Час поділіть на кількість обертів.", "T = t : N."),
    tq("Як знайти обертову частоту?", ["n = 1 : T", "n = T · 2", "n = T + 1", "n = T"], 0, "Скільки обертів за 1 секунду.", "n = 1 : T."),
    tq("t = 30 с, N = 15. T = ?", ["45 с", "0,5 с", "2 с", "15 с"], 2, "30 : 15.", "T = 2 с."),
    ...varQ,
  ];
}

const GHOST: GhostItem[] = [
  { t: "circle", x: 300, y: 250, r: 0, s: 1 },
  { t: "hand", x: 300, y: 90, r: 0, s: 1 },
  { t: "thread", x: 300, y: 165, r: -35, s: 1 },
  { t: "stopwatch", x: 490, y: 235, r: 0, s: 1 },
];

export function OopRotation({ variant, media }: { variant: OopVariant; media?: ReactNode }) {
  const lv = useLv();
  const sim = variant === "simulation";
  const trials = lv === 5 ? [{ n: 1, N: 10 }] : [{ n: 1, N: 10 }, { n: 2, N: 20 }];
  const ids = (p: string) => trials.map((t) => `${p}${t.n}`);
  const body = sim ? "планета" : "тіло";

  return (
    <LabForm sheetName={oopSheet("Період обертання", variant)} oopGrading={GRADING}>
      <StudentBlock />

      <OopIntro
        steps={[
          sim ? "Запустіть симуляцію. Планета рухається навколо Сонця." : variant === "video" ? "Увімкніть відео. Тіло рухається по колу." : "Візьміть нитку з тілом. Крутіть тіло над колом.",
          "Увімкніть секундомір і рахуйте оберти.",
          "Після потрібної кількості обертів зупиніть секундомір.",
          "Запишіть час у таблицю.",
        ]}
        steps5={["Увімкнути секундомір", "Рахувати оберти", "Зупинити секундомір", "Записати час"]}
      >
        <p>
          {sim ? "Планета" : "Тіло"} рухається по колу. Ми рахуємо оберти й міряємо час. Потім знаходимо час
          одного оберту — <strong>період T</strong>.
        </p>
      </OopIntro>

      <Section title="Експеримент">
        <Need ids={ids("t")} text="Запишіть час для кожного досліду." />
        <OopMedia variant={variant} media={media} />
        {lv === 3 && !sim && (
          <p>Радіус кола R = <Cell id="R" /> м</p>
        )}
        <LabTable>
          <thead>
            <tr>{["Дослід", "Обертів N", "Час t, с"].map((h, i) => <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>)}</tr>
          </thead>
          <tbody>
            {trials.map((t) => (
              <tr key={t.n}><Td>{t.n}</Td><Td>{t.N}</Td><Td><Cell id={`t${t.n}`} /></Td></tr>
            ))}
          </tbody>
        </LabTable>
        <p className="text-sm text-muted-foreground">Один оберт — {body} повернулося в ту саму точку.</p>
      </Section>

      <Section title="Обчислення">
        <Need ids={lv === 5 ? ["T1"] : [...ids("T"), ...ids("n")]} text="Обчисліть період і частоту." />
        {lv < 5 ? <OopExample>t = 20 с, N = 10. T = 20 : 10 = 2 с. n = 1 : 2 = 0,5 об/с.</OopExample> : <p>Рахуйте разом із дорослим: час поділіть на 10.</p>}
        {trials.map((t) => (
          <div key={t.n} className="space-y-1">
            <p><strong>Дослід {t.n}</strong></p>
            <p>Крок 1. T = t : {t.N} = <Cell id={`T${t.n}`} /> с</p>
            {lv < 5 && <p>Крок 2. n = 1 : T = <Cell id={`n${t.n}`} /> об/с</p>}
          </div>
        ))}
        {lv === 3 && !sim && (
          <p>Крок 3. v = 2 · 3,14 · R : T = <Cell id="v1" /> м/с</p>
        )}
        {lv < 5 && <Choice id="oop_cmp" question="Періоди в дослідах 1 і 2…" options={["майже однакові", "дуже різні"]} />}
      </Section>

      <OopScheme
        variant={variant}
        blocks={sim
          ? { 3: ["circle", "ball", "stopwatch", "mark"], 4: ["circle", "ball", "stopwatch"], 5: ["circle", "ball"] }
          : { 3: ["circle", "hand", "thread", "stopwatch", "phone"], 4: ["circle", "hand", "thread", "stopwatch"], 5: ["circle", "hand", "thread"] }}
        blockNames={sim ? { circle: "Орбіта", ball: "Планета", mark: "Сонце" } : { thread: "Тіло на нитці" }}
        labels={sim ? ["орбіта", "планета", "Сонце", "секундомір"] : ["коло", "тіло", "нитка", "секундомір"]}
        ghost={sim ? undefined : GHOST}
      />

      <OopTestSection questions={tests(variant, lv)} />

      <Section title="Висновок">
        <Need ids={lv === 5 ? ["oop_c1", "oop_c2"] : ["oop_c1", "oop_c2", "oop_c_T"]} text="Заповніть висновок." />
        {lv < 5 ? (
          <>
            <WordBank id="oop_c1" text={`Я вимірював(ла) [___] обертання ${sim ? "планети" : "тіла"}.`} words={lv === 3 ? ["період", "масу", "температуру"] : ["період", "масу"]} />
            <WordBank id="oop_c2" text="Період — це час [___] оберту." words={["одного", "десяти"]} />
            <p>Мій період T = <Cell id="oop_c_T" /> с.</p>
            {lv === 3 && <WordBank id="oop_c3" text="Похибка виникає через [___] під час вмикання секундоміра." words={["запізнення", "колір"]} />}
            <OopFree />
          </>
        ) : (
          <>
            <Choice id="oop_c1" question={`${sim ? "Планета" : "Тіло"} рухалось по…`} options={["колу", "прямій"]} />
            <Choice id="oop_c2" question="Час я міряв(ла)…" options={["секундоміром", "лінійкою"]} />
          </>
        )}
      </Section>

      <OopSelf />
    </LabForm>
  );
}
