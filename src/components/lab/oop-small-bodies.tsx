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

/* Експериментальна робота № 1 (7 клас) «Розміри малих тіл» — адаптований бланк для всіх варіантів. */

const GRADING = makeOopGrading(
  { data: "записано довжину ряду й кількість тіл", calc: "розмір одного тіла d = L : n" },
  {
    3: "Горох, пшоно й нитка методом рядів, тест із 5 питань, схема, висновок із пропусками.",
    4: "Горох і нитка методом рядів за прикладом, тест із 4 питань, схема за зразком, банк слів.",
    5: "Горох методом рядів із дорослим, тест із 3 питань, схема за зразком, вибір відповіді.",
  },
);

function tests(v: OopVariant, lv: Lv): TestQuestion[] {
  if (lv === 5)
    return [
      tq("Горошини кладемо…", [{ text: "впритул у ряд", emoji: "🟢🟢🟢" }, { text: "купкою", emoji: "🫛" }], 0, "Без щілин.", "Впритул у ряд."),
      tq("Чим міряють довжину ряду?", [{ text: "лінійкою", emoji: "📏" }, { text: "терезами", emoji: "⚖️" }], 0, "На ній є міліметри.", "Лінійкою."),
      tq("Горошина…", [{ text: "маленька", emoji: "🟢" }, { text: "велика", emoji: "🍉" }], 0, "Її важко поміряти одну.", "Тому міряємо цілий ряд."),
    ];
  const n = lv === 3 ? 4 : 3;
  const cut = <T,>(a: T[]) => a.slice(0, n);
  const varQ = byVariant(v, {
    instruments: tq("Як вирівняти ряд горошин?", cut(["зубочисткою", "пальцем згори", "струснути", "ніяк"]), 0, "Тонким предметом зручно підсувати.", "Зубочисткою."),
    other: tq("Як порахувати горошини у відео?", cut(["зупинити відео й порахувати", "вгадати", "взяти будь-яке число", "не рахувати"]), 0, "Пауза зупиняє кадр.", "Зупиняємо відео й рахуємо."),
  });
  if (lv === 4)
    return [
      tq("Як знайти розмір однієї горошини?", ["d = L : n", "d = L · n", "d = L + n"], 0, "Довжину ряду поділіть на кількість.", "d = L : n."),
      tq("L = 60 мм, n = 10. d = ?", ["6 мм", "600 мм", "70 мм"], 0, "60 : 10.", "6 мм."),
      tq("Між горошинами не має бути…", ["щілин", "горошин", "лінійки"], 0, "Ряд щільний.", "Щілин."),
      ...varQ,
    ];
  return [
    tq("Метод рядів — це…", ["міряємо ряд тіл і ділимо на їх кількість", "міряємо одне тіло", "зважуємо тіла", "рахуємо час"], 0, "Ряд — багато тіл.", "Міряємо ряд і ділимо на кількість."),
    tq("Як знайти діаметр однієї горошини?", ["d = L · n", "d = L : n", "d = n : L", "d = L − n"], 1, "Довжину ряду поділіть на кількість.", "d = L : n."),
    tq("Більше тіл у ряді — результат…", ["точніший", "гірший", "той самий", "неможливий"], 0, "Похибка ділиться на n.", "Точніший."),
    tq("Ряд нитки 30 мм, витків 20. Товщина?", ["1,5 мм", "600 мм", "10 мм", "50 мм"], 0, "30 : 20.", "1,5 мм."),
    ...varQ,
  ];
}

const GHOST: GhostItem[] = [
  { t: "ruler", x: 300, y: 300, r: 0, s: 1 },
  { t: "beads", x: 300, y: 278, r: 0, s: 1 },
];

export function OopSmallBodies({ variant, media }: { variant: OopVariant; media?: ReactNode }) {
  const lv = useLv();
  const rows =
    lv === 3
      ? [{ id: "pea", name: "Горошина" }, { id: "millet", name: "Пшоно" }, { id: "thread", name: "Нитка (витки)" }]
      : lv === 4
        ? [{ id: "pea", name: "Горошина" }, { id: "thread", name: "Нитка (витки)" }]
        : [{ id: "pea", name: "Горошина" }];
  const ids = (p: string) => rows.map((r) => `${p}_${r.id}`);

  return (
    <LabForm sheetName={oopSheet("Розміри малих тіл", variant)} oopGrading={GRADING}>
      <StudentBlock />

      <OopIntro
        steps={[
          "Покладіть горошини в ряд впритул.",
          "Поміряйте лінійкою довжину ряду L.",
          "Порахуйте горошини n.",
          "Поділіть L на n.",
        ]}
        steps5={["Скласти ряд", "Поміряти ряд", "Порахувати тіла", "Записати числа"]}
      >
        <p>
          Одна горошина дуже маленька, її важко поміряти. Тому ми міряємо цілий ряд і ділимо на кількість
          горошин — це <strong>метод рядів</strong>.
        </p>
      </OopIntro>

      <Section title="Експеримент">
        <Need ids={[...ids("L"), ...ids("n")]} text="Запишіть довжину ряду й кількість тіл." />
        <OopMedia variant={variant} media={media} />
        <LabTable>
          <thead>
            <tr>{["Тіло", "Довжина ряду L, мм", "Кількість n"].map((h, i) => <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>)}</tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}><Td>{r.name}</Td><Td><Cell id={`L_${r.id}`} /></Td><Td><Cell id={`n_${r.id}`} /></Td></tr>
            ))}
          </tbody>
        </LabTable>
      </Section>

      <Section title="Обчислення">
        <Need ids={ids("d")} text="Обчисліть розмір одного тіла." />
        {lv < 5 ? <OopExample>L = 60 мм, n = 10. d = 60 : 10 = 6 мм.</OopExample> : <p>Рахуйте разом із дорослим: довжину поділіть на кількість.</p>}
        {rows.map((r) => (
          <p key={r.id}>{r.name}: d = L : n = <Cell id={`d_${r.id}`} /> мм</p>
        ))}
      </Section>

      <OopScheme
        variant={variant}
        blocks={{ 3: ["ruler", "beads", "arrow"], 4: ["ruler", "beads"], 5: ["ruler", "beads"] }}
        blockNames={{ beads: "Горошини в ряд", arrow: "Довжина ряду L" }}
        labels={["лінійка", "горошини", "довжина ряду", "щілин немає"]}
        ghost={GHOST}
      />

      <OopTestSection questions={tests(variant, lv)} />

      <Section title="Висновок">
        <Need ids={lv === 5 ? ["oop_c1", "oop_c2"] : ["oop_c1", "oop_c2", "oop_c_d"]} text="Заповніть висновок." />
        {lv < 5 ? (
          <>
            <WordBank id="oop_c1" text="Розміри малих тіл я вимірював(ла) методом [___]." words={lv === 3 ? ["рядів", "зважування", "мензурки"] : ["рядів", "зважування"]} />
            <WordBank id="oop_c2" text="Щоб результат був точнішим, у ряді має бути [___] тіл." words={["більше", "менше"]} />
            <p>Діаметр горошини d = <Cell id="oop_c_d" /> мм.</p>
            <OopFree />
          </>
        ) : (
          <>
            <Choice id="oop_c1" question="Горошини я клав(ла)…" options={["в ряд", "купкою"]} />
            <Choice id="oop_c2" question="Ряд я міряв(ла)…" options={["лінійкою", "терезами"]} />
          </>
        )}
      </Section>

      <OopSelf />
    </LabForm>
  );
}
