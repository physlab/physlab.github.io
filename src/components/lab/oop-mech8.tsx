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

/* 8 клас, лабораторні № 1 (важіль) і № 2 (похила площина) — адаптовані бланки для всіх варіантів. */

const cut = <T,>(lv: Lv, a: T[]) => a.slice(0, lv === 3 ? 4 : 3);
const videoQ = (lv: Lv) =>
  tq("Як точно прочитати число з відео?", cut(lv, ["поставити відео на паузу", "дивитися швидко", "вимкнути звук", "вгадати"]), 0, "Пауза зупиняє кадр.", "На паузі число видно чітко.");

/* ======================= № 1. Важіль ======================= */

const LEVER_GRADING = makeOopGrading(
  { data: "записано сили (кількість тягарців) і плечі", calc: "моменти сил M = F · d і їх порівняння" },
  {
    3: "2 досліди, моменти сил, тест із 5 питань, схема, висновок із пропусками.",
    4: "2 досліди, моменти сил за прикладом, тест із 4 питань, схема за зразком, банк слів.",
    5: "1 дослід, порівняння моментів із дорослим, тест із 3 питань, схема за зразком, вибір відповіді.",
  },
);

function leverTests(v: OopVariant, lv: Lv): TestQuestion[] {
  if (lv === 5)
    return [
      tq("Гойдалка — це…", [{ text: "важіль", emoji: "⚖️" }, { text: "колесо", emoji: "🛞" }], 0, "Вона має вісь посередині.", "Гойдалка — це важіль."),
      tq("Важкий тягарець треба вішати…", [{ text: "ближче до осі", emoji: "🎯" }, { text: "далі від осі", emoji: "↔️" }], 0, "Згадайте дослід.", "Ближче до осі."),
      tq("Важіль у рівновазі — він…", [{ text: "горизонтальний", emoji: "➖" }, { text: "нахилений", emoji: "↘️" }], 0, "Подивіться на рисунок.", "Важіль стоїть горизонтально."),
    ];
  const varQ = byVariant(v, {
    instruments: tq("Що роблять перед дослідом?", cut(lv, ["врівноважують важіль гайками", "вішають усі тягарці", "знімають важіль", "нічого"]), 0, "Важіль має стояти рівно без тягарців.", "Врівноважують важіль гайками."),
    video: videoQ(lv),
    other: tq("Як у моделі знайти плече сили?", cut(lv, ["номер отвору × 2 см", "кількість тягарців", "номер отвору × 10 см", "ніяк"]), 0, "Отвори через 2 см.", "Плече = номер отвору × 2 см."),
  });
  if (lv === 4)
    return [
      tq("Плече сили — це відстань від…", ["осі до точки, де діє сила", "краю до краю важеля", "стола до важеля"], 0, "Міряємо від осі.", "Від осі обертання до точки дії сили."),
      tq("Як знайти момент сили?", ["M = F · d", "M = F : d", "M = F + d"], 0, "Силу множать на плече.", "M = F · d."),
      tq("F = 2 Н, d = 0,1 м. M = ?", ["0,2 Н·м", "20 Н·м", "2,1 Н·м"], 0, "2 · 0,1.", "0,2 Н·м."),
      ...varQ,
    ];
  return [
    tq("Важіль у рівновазі, коли…", ["M₁ = M₂", "F₁ = F₂ завжди", "d₁ = d₂ завжди", "тягарців немає"], 0, "Порівняйте моменти.", "Моменти сил рівні."),
    tq("Як знайти момент сили?", ["M = F : d", "M = F · d", "M = F + d", "M = d : F"], 1, "Силу множать на плече.", "M = F · d."),
    tq("1 Н на плечі 0,2 м врівноважить 2 Н на плечі…", ["0,1 м", "0,4 м", "0,2 м", "2 м"], 0, "1 · 0,2 = 2 · d.", "d = 0,1 м."),
    tq("12 см — це…", ["0,12 м", "1,2 м", "12 м", "0,012 м"], 0, "Поділіть на 100.", "0,12 м."),
    ...varQ,
  ];
}

const LEVER_GHOST: GhostItem[] = [
  { t: "table", x: 300, y: 285, r: 0, s: 1 },
  { t: "stand", x: 300, y: 215, r: 0, s: 1 },
  { t: "lever", x: 300, y: 145, r: 0, s: 1 },
  { t: "weight", x: 180, y: 168, r: 0, s: 1 },
  { t: "weight", x: 400, y: 168, r: 0, s: 1 },
  { t: "weight", x: 400, y: 200, r: 0, s: 1 },
];

export function OopLever({ variant, media }: { variant: OopVariant; media?: ReactNode }) {
  const lv = useLv();
  const trials = lv === 5 ? [{ n: 1, F1: 1, F2: 2 }] : [{ n: 1, F1: 1, F2: 2 }, { n: 2, F1: 2, F2: 3 }];
  const ids = (p: string) => trials.map((t) => `${p}${t.n}`);
  return (
    <LabForm sheetName={oopSheet("Рівновага важеля", variant)} oopGrading={LEVER_GRADING}>
      <StudentBlock />
      <OopIntro
        steps={[
          "Підвісьте тягарці з двох боків від осі.",
          "Пересувайте тягарці, доки важіль не стане горизонтально.",
          "Поміряйте плечі d₁ і d₂ (від осі до тягарців).",
          "Запишіть числа в таблицю.",
        ]}
        steps5={["Підвісити тягарці", "Врівноважити важіль", "Поміряти плечі", "Записати числа"]}
      >
        <p>Важіль — це планка, що обертається навколо осі. Ми шукаємо, як врівноважити важіль тягарцями. Один тягарець тисне з силою ≈ 1 Н.</p>
      </OopIntro>

      <Section title="Експеримент">
        <Need ids={[...ids("d1_"), ...ids("d2_")]} text="Запишіть плечі для кожного досліду." />
        <OopMedia variant={variant} media={media} />
        <LabTable>
          <thead>
            <tr>{["Дослід", "Ліворуч F₁, Н", "Плече d₁, м", "Праворуч F₂, Н", "Плече d₂, м"].map((h, i) => <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>)}</tr>
          </thead>
          <tbody>
            {trials.map((t) => (
              <tr key={t.n}><Td>{t.n}</Td><Td>{t.F1}</Td><Td><Cell id={`d1_${t.n}`} /></Td><Td>{t.F2}</Td><Td><Cell id={`d2_${t.n}`} /></Td></tr>
            ))}
          </tbody>
        </LabTable>
        <p className="text-sm text-muted-foreground">Сантиметри переведіть у метри: поділіть на 100 (12 см = 0,12 м).</p>
      </Section>

      <Section title="Обчислення">
        <Need ids={lv === 5 ? ["oop_cmp"] : [...ids("M1_"), ...ids("M2_")]} text="Обчисліть моменти сил." />
        {lv < 5 ? <OopExample>F₁ = 1 Н, d₁ = 0,2 м → M₁ = 1 · 0,2 = 0,2 Н·м. F₂ = 2 Н, d₂ = 0,1 м → M₂ = 0,2 Н·м.</OopExample> : <p>Порівняйте разом із дорослим.</p>}
        {lv < 5 && trials.map((t) => (
          <div key={t.n} className="space-y-1">
            <p><strong>Дослід {t.n}</strong></p>
            <p>M₁ = F₁ · d₁ = <Cell id={`M1_${t.n}`} /> Н·м</p>
            <p>M₂ = F₂ · d₂ = <Cell id={`M2_${t.n}`} /> Н·м</p>
          </div>
        ))}
        <Choice id="oop_cmp" question={lv < 5 ? "Моменти M₁ і M₂…" : "Більше тягарців висить…"} options={lv < 5 ? ["майже однакові", "дуже різні"] : ["ближче до осі", "далі від осі"]} />
      </Section>

      <OopScheme
        variant={variant}
        blocks={{ 3: ["stand", "lever", "weight", "ruler", "arrow"], 4: ["stand", "lever", "weight", "ruler"], 5: ["stand", "lever", "weight"] }}
        blockNames={{ arrow: "Плече d" }}
        labels={["вісь", "тягарці", "плече d₁", "плече d₂"]}
        ghost={LEVER_GHOST}
      />

      <OopTestSection questions={leverTests(variant, lv)} />

      <Section title="Висновок">
        <Need ids={["oop_c1", "oop_c2"]} text="Заповніть висновок." />
        {lv < 5 ? (
          <>
            <WordBank id="oop_c1" text="Важіль у рівновазі, коли моменти сил [___]." words={lv === 3 ? ["рівні", "різні", "нульові"] : ["рівні", "різні"]} />
            <WordBank id="oop_c2" text="Більша сила має [___] плече." words={["менше", "більше"]} />
            <OopFree />
          </>
        ) : (
          <>
            <Choice id="oop_c1" question="Важіль у рівновазі —" options={["горизонтальний", "нахилений"]} />
            <Choice id="oop_c2" question="Важкий вантаж вішаємо…" options={["ближче до осі", "далі від осі"]} />
          </>
        )}
      </Section>
      <OopSelf />
    </LabForm>
  );
}

/* ======================= № 2. Похила площина ======================= */

const INCLINE_GRADING = makeOopGrading(
  { data: "записано вагу, силу тяги, довжину й висоту площини", calc: "корисна й повна робота, ККД" },
  {
    3: "2 досліди, корисна й повна робота, ККД, тест із 5 питань, схема, висновок із пропусками.",
    4: "1 дослід, роботи й ККД за прикладом, тест із 4 питань, схема за зразком, банк слів.",
    5: "1 дослід, порівняння сили тяги й ваги з дорослим, тест із 3 питань, схема за зразком, вибір відповіді.",
  },
);

function inclineTests(v: OopVariant, lv: Lv): TestQuestion[] {
  if (lv === 5)
    return [
      tq("По пандусу візок котити…", [{ text: "легше", emoji: "🛒" }, { text: "важче", emoji: "🏋️" }], 0, "Пандус — похила площина.", "Легше, ніж піднімати."),
      tq("Чим міряють силу?", [{ text: "динамометром", emoji: "🔩" }, { text: "термометром", emoji: "🌡️" }], 0, "У ньому пружина.", "Динамометром."),
      tq("Брусок тягнемо…", [{ text: "рівномірно", emoji: "🐢" }, { text: "ривками", emoji: "💥" }], 0, "Так показ не стрибає.", "Рівномірно."),
    ];
  const varQ = byVariant(v, {
    instruments: tq("Як тримати динамометр?", cut(lv, ["паралельно площині", "вертикально", "під кутом до площини", "як завгодно"]), 0, "Сила діє вздовж площини.", "Паралельно площині."),
    video: videoQ(lv),
    other: tq("Коли в моделі читати силу тяги?", cut(lv, ["поки брусок рухається", "коли брусок стоїть унизу", "до натискання кнопки", "ніколи"]), 0, "Сила тяги — під час руху.", "Поки брусок рівномірно рухається."),
  });
  if (lv === 4)
    return [
      tq("Корисна робота — це…", ["P · h", "F · l", "P · l"], 0, "Піднімаємо на висоту h.", "A кор = P · h."),
      tq("ККД похилої площини завжди…", ["менший від 100 %", "більший від 100 %", "дорівнює 100 %"], 0, "Заважає тертя.", "Менший від 100 %."),
      tq("A кор = 1 Дж, A повна = 2 Дж. ККД?", ["50 %", "200 %", "2 %"], 0, "1 : 2 · 100 %.", "50 %."),
      ...varQ,
    ];
  return [
    tq("Повна робота — це…", ["P · h", "F · l", "P : h", "F : l"], 1, "Тягнемо силою F уздовж l.", "A повна = F · l."),
    tq("Чому ККД менший від 100 %?", ["через тертя", "через колір бруска", "через лінійку", "ККД більший"], 0, "Частина роботи йде на тертя.", "Через тертя."),
    tq("P = 2 Н, h = 0,2 м. A кор = ?", ["0,4 Дж", "10 Дж", "2,2 Дж", "0,1 Дж"], 0, "2 · 0,2.", "0,4 Дж."),
    tq("Похила площина дає виграш у…", ["силі", "роботі", "часі", "масі"], 0, "Тягнути легше, ніж піднімати.", "У силі."),
    ...varQ,
  ];
}

const INCLINE_GHOST: GhostItem[] = [
  { t: "table", x: 300, y: 285, r: 0, s: 1 },
  { t: "stand", x: 470, y: 215, r: 0, s: 1 },
  { t: "board", x: 300, y: 225, r: -14, s: 0.85 },
  { t: "box", x: 250, y: 220, r: -14, s: 1.1 },
  { t: "dynamometer", x: 340, y: 192, r: -104, s: 0.9 },
];

export function OopIncline({ variant, media }: { variant: OopVariant; media?: ReactNode }) {
  const lv = useLv();
  const trials = lv === 3 ? [{ n: 1, w: "брусок" }, { n: 2, w: "брусок + 1 тягарець" }] : [{ n: 1, w: "брусок" }];
  const ids = (p: string) => trials.map((t) => `${p}${t.n}`);
  return (
    <LabForm sheetName={oopSheet("ККД похилої площини", variant)} oopGrading={INCLINE_GRADING}>
      <StudentBlock />
      <OopIntro
        steps={[
          "Поміряйте довжину l і висоту h площини.",
          "Зважте брусок динамометром — це вага P.",
          "Тягніть брусок угору площиною рівномірно — це сила тяги F.",
          "Запишіть числа в таблицю.",
        ]}
        steps5={["Поміряти площину", "Зважити брусок", "Тягнути брусок угору", "Записати числа"]}
      >
        <p>Ми піднімаємо брусок похилою площиною. Тягнути легше, ніж піднімати. Але частина роботи йде на тертя. Знаходимо <strong>ККД</strong>.</p>
      </OopIntro>

      <Section title="Експеримент">
        <Need ids={["l", "h", ...ids("P"), ...ids("F")]} text="Запишіть розміри площини, вагу й силу тяги." />
        <OopMedia variant={variant} media={media} />
        <p>Довжина площини l = <Cell id="l" /> м; висота h = <Cell id="h" /> м</p>
        <LabTable>
          <thead>
            <tr>{["Дослід", "Що тягнемо", "Вага P, Н", "Сила тяги F, Н"].map((x, i) => <HeaderCell key={x} id={`h${i + 1}`} text={x}>{x}</HeaderCell>)}</tr>
          </thead>
          <tbody>
            {trials.map((t) => (
              <tr key={t.n}><Td>{t.n}</Td><Td>{t.w}</Td><Td><Cell id={`P${t.n}`} /></Td><Td><Cell id={`F${t.n}`} /></Td></tr>
            ))}
          </tbody>
        </LabTable>
      </Section>

      <Section title="Обчислення">
        <Need ids={lv === 5 ? ["oop_cmp"] : [...ids("Ak"), ...ids("Ap"), ...ids("eta")]} text="Обчисліть роботи й ККД." />
        {lv < 5 ? <OopExample>P = 2 Н, h = 0,2 м, F = 1 Н, l = 0,6 м. A кор = 2 · 0,2 = 0,4 Дж. A повна = 1 · 0,6 = 0,6 Дж. ККД = 0,4 : 0,6 · 100 % ≈ 67 %.</OopExample> : <p>Порівняйте разом із дорослим.</p>}
        {lv < 5 && trials.map((t) => (
          <div key={t.n} className="space-y-1">
            <p><strong>Дослід {t.n}</strong></p>
            <p>Крок 1. A кор = P · h = <Cell id={`Ak${t.n}`} /> Дж</p>
            <p>Крок 2. A повна = F · l = <Cell id={`Ap${t.n}`} /> Дж</p>
            <p>Крок 3. ККД = A кор : A повна · 100 % = <Cell id={`eta${t.n}`} /> %</p>
          </div>
        ))}
        <Choice id="oop_cmp" question="Сила тяги F порівняно з вагою P…" options={["менша", "більша"]} />
      </Section>

      <OopScheme
        variant={variant}
        blocks={{ 3: ["table", "stand", "board", "box", "dynamometer", "ruler"], 4: ["table", "stand", "board", "box", "dynamometer"], 5: ["stand", "board", "box", "dynamometer"] }}
        blockNames={{ board: "Похила площина", box: "Брусок" }}
        labels={["брусок", "динамометр", "висота h", "довжина l"]}
        ghost={INCLINE_GHOST}
      />

      <OopTestSection questions={inclineTests(variant, lv)} />

      <Section title="Висновок">
        <Need ids={["oop_c1", "oop_c2"]} text="Заповніть висновок." />
        {lv < 5 ? (
          <>
            <WordBank id="oop_c1" text="Корисна робота [___] за повну." words={lv === 3 ? ["менша", "більша", "дорівнює"] : ["менша", "більша"]} />
            <WordBank id="oop_c2" text="ККД менший від 100 % через [___]." words={["тертя", "світло"]} />
            {lv === 3 && <p>ККД похилої площини ≈ <Cell id="oop_c_eta" /> %.</p>}
            <OopFree />
          </>
        ) : (
          <>
            <Choice id="oop_c1" question="Тягнути площиною…" options={["легше, ніж піднімати", "важче, ніж піднімати"]} />
            <Choice id="oop_c2" question="Силу міряють…" options={["динамометром", "лінійкою"]} />
          </>
        )}
      </Section>
      <OopSelf />
    </LabForm>
  );
}
