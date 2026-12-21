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

/* Лабораторна робота № 8 (7 клас) «Тиск твердого тіла» — адаптований бланк для всіх варіантів. */

const GRADING = makeOopGrading(
  { data: "записано вагу бруска й розміри граней", calc: "площа грані й тиск" },
  {
    3: "2 грані: площа в см² і м², тиск, тест із 5 питань, схема, висновок із пропусками.",
    4: "2 грані: площа в см², тиск за прикладом, тест із 4 питань, схема за зразком, банк слів.",
    5: "Вага й розміри з дорослим, порівняння граней, тест із 3 питань, схема за зразком, вибір відповіді.",
  },
);

function tests(v: OopVariant, lv: Lv): TestQuestion[] {
  if (lv === 5)
    return [
      tq("По снігу легше йти…", [{ text: "у лижах", emoji: "🎿" }, { text: "у черевиках", emoji: "👟" }], 0, "Лижі широкі.", "Лижі зменшують тиск."),
      tq("Гострий ніж ріже…", [{ text: "легко", emoji: "🔪" }, { text: "погано", emoji: "🥄" }], 0, "Лезо тонке.", "Гострий ніж ріже легко."),
      tq("Чим міряють довжину бруска?", [{ text: "лінійкою", emoji: "📏" }, { text: "терезами", emoji: "⚖️" }], 0, "На ній є сантиметри.", "Довжину міряють лінійкою."),
    ];
  const n = lv === 3 ? 4 : 3;
  const cut = <T,>(a: T[]) => a.slice(0, n);
  const varQ = byVariant(v, {
    instruments: tq("Як дізнатися вагу бруска?", cut(["підвісити до динамометра", "поміряти лінійкою", "подивитися на колір", "порахувати грані"]), 0, "Динамометр показує силу.", "Підвісити до динамометра."),
    video: tq("Як переписати розміри з відео?", cut(["зупинити відео й прочитати лінійку", "вгадати", "взяти з іншої роботи", "пропустити"]), 0, "Пауза зупиняє кадр.", "Зупиняємо відео й читаємо лінійку."),
    other: tq("Що змінюємо в моделі, щоб змінити тиск?", cut(["грань, на якій стоїть брусок", "колір бруска", "назву", "нічого"]), 0, "Тиск залежить від площі.", "Ставимо брусок на іншу грань."),
  });
  if (lv === 4)
    return [
      tq("Як знайти площу грані?", ["S = a · b", "S = a + b", "S = a : b"], 0, "Довжину помножте на ширину.", "S = a · b."),
      tq("Як знайти тиск?", ["p = F : S", "p = F · S", "p = F + S"], 0, "Силу поділіть на площу.", "p = F : S."),
      tq("Брусок поставили на меншу грань. Тиск…", ["більший", "менший", "такий самий"], 0, "Сила та сама, площа менша.", "Тиск більший."),
      ...varQ,
    ];
  return [
    tq("Тиск — це…", ["сила на площу", "маса на об’єм", "шлях за час", "площа на силу"], 0, "Скільки сили припадає на 1 м².", "p = F : S."),
    tq("1 см² — це…", ["0,0001 м²", "0,01 м²", "100 м²", "1 м²"], 0, "У 1 м² — 10 000 см².", "1 см² = 0,0001 м²."),
    tq("Менша площа опори — тиск…", ["менший", "більший", "такий самий", "нуль"], 1, "Сила та сама.", "Тиск більший."),
    tq("F = 2 Н, S = 0,01 м². p = ?", ["200 Па", "0,02 Па", "2 Па", "20 Па"], 0, "2 : 0,01.", "200 Па."),
    ...varQ,
  ];
}

const GHOST: GhostItem[] = [
  { t: "table", x: 300, y: 285, r: 0, s: 1 },
  { t: "box", x: 300, y: 262, r: 0, s: 1.4 },
  { t: "ruler", x: 300, y: 312, r: 0, s: 0.8 },
];

export function OopPressure({ variant, media }: { variant: OopVariant; media?: ReactNode }) {
  const lv = useLv();
  const faces = [
    { n: 1, name: "Велика грань" },
    { n: 2, name: "Мала грань" },
  ];
  const ids = (p: string) => faces.map((f) => `${p}${f.n}`);

  return (
    <LabForm sheetName={oopSheet("Тиск твердого тіла", variant)} oopGrading={GRADING}>
      <StudentBlock />

      <OopIntro
        steps={[
          "Дізнайтеся вагу бруска F (динамометр).",
          "Поміряйте лінійкою довжину й ширину грані.",
          "Знайдіть площу грані S.",
          "Знайдіть тиск p = F : S.",
        ]}
        steps5={["Дізнатися вагу", "Поміряти грань", "Знайти площу", "Порівняти тиск"]}
      >
        <p>
          Брусок тисне на стіл. Ми знаходимо <strong>тиск p</strong> для двох граней і порівнюємо його.
        </p>
      </OopIntro>

      <Section title="Експеримент">
        <Need ids={["F", ...ids("a"), ...ids("b")]} text="Запишіть вагу й розміри граней." />
        <OopMedia variant={variant} media={media} />
        <p>Вага бруска F = <Cell id="F" /> Н</p>
        <LabTable>
          <thead>
            <tr>{["Грань", "Довжина a, см", "Ширина b, см"].map((h, i) => <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>)}</tr>
          </thead>
          <tbody>
            {faces.map((f) => (
              <tr key={f.n}><Td>{f.name}</Td><Td><Cell id={`a${f.n}`} /></Td><Td><Cell id={`b${f.n}`} /></Td></tr>
            ))}
          </tbody>
        </LabTable>
      </Section>

      <Section title="Обчислення">
        <Need ids={lv === 5 ? ids("S") : lv === 4 ? [...ids("S"), ...ids("p")] : [...ids("S"), ...ids("Sm"), ...ids("p")]} text="Виконайте кроки обчислень." />
        {lv === 3 && <OopExample>a = 10 см, b = 5 см. S = 50 см² = 50 : 10 000 = 0,005 м². F = 2 Н. p = 2 : 0,005 = 400 Па.</OopExample>}
        {lv === 4 && <OopExample>a = 10 см, b = 5 см. S = 50 см². F = 2 Н. p = 2 : 50 · 10 000 = 400 Па.</OopExample>}
        {lv === 5 && <p>Рахуйте разом із дорослим: довжину помножте на ширину.</p>}
        {faces.map((f) => (
          <div key={f.n} className="space-y-1">
            <p><strong>{f.name}</strong></p>
            <p>Крок 1. S = a · b = <Cell id={`S${f.n}`} /> см²</p>
            {lv === 3 && <p>Крок 2. S = <Cell id={`S${f.n}`} /> : 10 000 = <Cell id={`Sm${f.n}`} /> м²</p>}
            {lv < 5 && <p>Крок {lv === 3 ? 3 : 2}. p = F : S = <Cell id={`p${f.n}`} /> Па</p>}
          </div>
        ))}
        <Choice id="oop_cmp" question="Більший тиск, коли брусок стоїть на…" options={["малій грані", "великій грані"]} />
      </Section>

      <OopScheme
        variant={variant}
        blocks={{ 3: ["table", "box", "ruler", "dynamometer", "arrow"], 4: ["table", "box", "ruler", "dynamometer"], 5: ["table", "box", "ruler"] }}
        blockNames={{ box: "Брусок", arrow: "Сила тиску" }}
        labels={["брусок", "стіл", "лінійка", "динамометр"]}
        ghost={GHOST}
      />

      <OopTestSection questions={tests(variant, lv)} />

      <Section title="Висновок">
        <Need ids={["oop_c1", "oop_c2"]} text="Заповніть висновок." />
        {lv < 5 ? (
          <>
            <WordBank id="oop_c1" text="Чим менша площа опори, тим [___] тиск." words={["більший", "менший"]} />
            <WordBank id="oop_c2" text="Тиск дорівнює силі, поділеній на [___]." words={lv === 3 ? ["площу", "масу", "час"] : ["площу", "масу"]} />
            <OopFree />
          </>
        ) : (
          <>
            <Choice id="oop_c1" question="Брусок на малій грані тисне…" options={["сильніше", "слабше"]} />
            <Choice id="oop_c2" question="Розміри бруска міряють…" options={["лінійкою", "терезами"]} />
          </>
        )}
      </Section>

      <OopSelf />
    </LabForm>
  );
}
