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

/*
 * 8 клас, лабораторні № 6–10 (електричні кола) — адаптовані бланки для всіх варіантів:
 * OopResistance (№ 6), OopSeries (№ 7), OopParallel (№ 8), OopPower (№ 9), OopHeater (№ 10).
 */

const cut = <T,>(lv: Lv, a: T[]) => a.slice(0, lv === 3 ? 4 : 3);

/* ---- зразок схеми: прямокутний контур, елементи на сторонах, між ними — проводи ---- */
type El = { t: string; x: number; y: number; vert?: boolean; half: number };
const X0 = 90, X1 = 510, Y0 = 80, Y1 = 270;
function wire(x1: number, y1: number, x2: number, y2: number): GhostItem {
  const len = Math.hypot(x2 - x1, y2 - y1);
  return { t: "wire", x: (x1 + x2) / 2, y: (y1 + y2) / 2, r: x1 === x2 ? 90 : 0, s: len / 120 };
}
function loop(top: El[], right: El[], left: El[], extra: GhostItem[] = []): GhostItem[] {
  const items: GhostItem[] = [];
  const side = (els: El[], fixed: number, from: number, to: number, vert: boolean) => {
    let cur = from;
    for (const e of [...els].sort((a, b) => (vert ? a.y - b.y : a.x - b.x))) {
      const c = vert ? e.y : e.x;
      if (c - e.half > cur + 2) items.push(vert ? wire(fixed, cur, fixed, c - e.half) : wire(cur, fixed, c - e.half, fixed));
      items.push({ t: e.t, x: e.x, y: e.y, r: vert ? 90 : 0, s: 1 });
      cur = c + e.half;
    }
    if (to > cur + 2) items.push(vert ? wire(fixed, cur, fixed, to) : wire(cur, fixed, to, fixed));
  };
  side(top, Y0, X0, X1, false);
  side(right, X1, Y0, Y1, true);
  side(left, X0, Y0, Y1, true);
  items.push(wire(X0, Y1, X1, Y1));
  return [...items, ...extra];
}
/** Вольтметр над елементом (x — центр елемента, half — половина його довжини) */
function voltOver(x: number, half: number): GhostItem[] {
  const a = x - half - 12, b = x + half + 12, y = Y0 - 50;
  return [
    { t: "voltmeter", x, y, r: 0, s: 1 },
    wire(a, y, x - 32, y), wire(x + 32, y, b, y),
    wire(a, y, a, Y0), wire(b, y, b, Y0),
  ];
}

const AV_GHOST = (load: "resistor" | "lamp", rheo: boolean) =>
  loop(
    [{ t: "key", x: 170, y: Y0, half: 28 }, { t: "ammeter", x: 260, y: Y0, half: 32 }, { t: load, x: 380, y: Y0, half: load === "lamp" ? 32 : 38 }],
    rheo ? [{ t: "rheostat", x: X1, y: 175, half: 38 }] : [],
    [{ t: "battery", x: X0, y: 175, half: 22 }],
    voltOver(380, load === "lamp" ? 32 : 38),
  );

const BLOCKS_AV = (load: "resistor" | "lamp", rheo: boolean): Record<Lv, string[]> => {
  const all = ["battery", "key", "ammeter", load, ...(rheo ? ["rheostat"] : []), "voltmeter", "wire"];
  return { 3: all, 4: all, 5: all };
};
const LABELS = ["джерело", "ключ", "амперметр", "вольтметр"];

const videoQ = (lv: Lv) =>
  tq("Як точно прочитати показ приладу у відео?", cut(lv, ["поставити відео на паузу", "дивитися швидко", "вимкнути звук", "вгадати"]), 0, "Пауза зупиняє кадр.", "На паузі число видно чітко.");
const simQ = (lv: Lv) =>
  tq("Що зробити в симуляції, щоб пішов струм?", cut(lv, ["замкнути ключ", "змінити колір проводу", "видалити джерело", "нічого"]), 0, "Коло має бути замкнене.", "Замкнути ключ (коло).");
const meterQ = (lv: Lv) =>
  tq("Як вмикають амперметр?", cut(lv, ["послідовно", "паралельно", "окремо від кола", "до розетки"]), 0, "Струм має йти крізь нього.", "Амперметр — послідовно.");

const lv5Electric: TestQuestion[] = [
  tq("Струм іде, коли коло…", [{ text: "замкнене", emoji: "🔁" }, { text: "розімкнене", emoji: "✂️" }], 0, "Ключ закритий.", "Коло замкнене."),
  tq("Чим міряють силу струму?", [{ text: "амперметром", emoji: "🅰️" }, { text: "термометром", emoji: "🌡️" }], 0, "На ньому буква A.", "Амперметром."),
];

const variantQ = (v: OopVariant, lv: Lv, instruments: TestQuestion) =>
  byVariant(v, { instruments, video: videoQ(lv), simulation: simQ(lv), model: simQ(lv) });

/* ======================= № 6. Опір провідника ======================= */

const R_GRADING = makeOopGrading(
  { data: "записано покази амперметра й вольтметра", calc: "опір R = U : I для кожного досліду" },
  {
    3: "3 досліди, опір, тест із 5 питань, схема кола, висновок із пропусками.",
    4: "2 досліди, опір за прикладом, тест із 4 питань, схема за зразком, банк слів.",
    5: "2 досліди з дорослим, тест із 3 питань, схема за зразком, вибір відповіді.",
  },
);

function rTests(v: OopVariant, lv: Lv): TestQuestion[] {
  if (lv === 5) return [...lv5Electric, tq("Чим міряють напругу?", [{ text: "вольтметром", emoji: "🅥" }, { text: "лінійкою", emoji: "📏" }], 0, "На ньому буква V.", "Вольтметром.")];
  const iq = tq("Як вмикають вольтметр?", cut(lv, ["паралельно до резистора", "послідовно", "замість джерела", "ніяк"]), 0, "Він міряє напругу на кінцях.", "Паралельно.");
  if (lv === 4)
    return [
      tq("Як знайти опір?", ["R = U : I", "R = U · I", "R = U + I"], 0, "Напругу ділять на силу струму.", "R = U : I."),
      tq("U = 2 В, I = 0,4 А. R = ?", ["5 Ом", "0,8 Ом", "2,4 Ом"], 0, "2 : 0,4.", "5 Ом."),
      meterQ(lv),
      ...variantQ(v, lv, iq),
    ];
  return [
    tq("Опір вимірюють в…", ["омах", "амперах", "вольтах", "ватах"], 0, "Позначка Ом.", "В омах."),
    tq("Як знайти опір?", ["R = U · I", "R = I : U", "R = U : I", "R = U − I"], 2, "Напругу ділять на силу струму.", "R = U : I."),
    tq("Струм збільшився, напруга теж. Опір резистора…", ["майже не змінився", "зріс у 10 разів", "зник", "став від’ємним"], 0, "Опір — властивість провідника.", "Майже не змінився."),
    tq("U = 3 В, I = 0,6 А. R = ?", ["5 Ом", "1,8 Ом", "0,2 Ом", "3,6 Ом"], 0, "3 : 0,6.", "5 Ом."),
    ...variantQ(v, lv, iq),
  ];
}

export function OopResistance({ variant, media }: { variant: OopVariant; media?: ReactNode }) {
  const lv = useLv();
  const trials = lv === 3 ? [1, 2, 3] : [1, 2];
  const ids = (p: string) => trials.map((n) => `${p}${n}`);
  return (
    <LabForm sheetName={oopSheet("Опір провідника", variant)} oopGrading={R_GRADING}>
      <StudentBlock />
      <OopIntro
        steps={["Складіть коло за схемою (або увімкніть модель).", "Замкніть ключ.", "Запишіть покази амперметра й вольтметра.", "Пересуньте повзунок реостата й повторіть."]}
        steps5={["Скласти коло", "Замкнути ключ", "Записати покази", "Пересунути повзунок"]}
      >
        <p>Амперметр показує <strong>силу струму I</strong>, вольтметр — <strong>напругу U</strong>. Ділимо напругу на силу струму — отримуємо <strong>опір R</strong>.</p>
      </OopIntro>
      <Section title="Експеримент">
        <Need ids={[...ids("U"), ...ids("I")]} text="Запишіть покази приладів." />
        <OopMedia variant={variant} media={media} />
        <LabTable>
          <thead><tr>{["Дослід", "Напруга U, В", "Сила струму I, А"].map((h, i) => <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>)}</tr></thead>
          <tbody>{trials.map((n) => <tr key={n}><Td>{n}</Td><Td><Cell id={`U${n}`} /></Td><Td><Cell id={`I${n}`} /></Td></tr>)}</tbody>
        </LabTable>
      </Section>
      <Section title="Обчислення">
        <Need ids={lv === 5 ? ["oop_cmp"] : ids("R")} text="Обчисліть опір." />
        {lv < 5 ? <OopExample>U = 2 В, I = 0,4 А. R = 2 : 0,4 = 5 Ом.</OopExample> : <p>Порівняйте покази разом із дорослим.</p>}
        {lv < 5 && trials.map((n) => <p key={n}>Дослід {n}: R = U : I = <Cell id={`R${n}`} /> Ом</p>)}
        <Choice id="oop_cmp" question={lv < 5 ? "Значення опору в дослідах…" : "Коли струм більший, напруга…"} options={lv < 5 ? ["майже однакові", "дуже різні"] : ["більша", "менша"]} />
      </Section>
      <OopScheme variant={variant} blocks={BLOCKS_AV("resistor", true)} labels={LABELS} ghost={AV_GHOST("resistor", true)} />
      <OopTestSection questions={rTests(variant, lv)} />
      <Section title="Висновок">
        <Need ids={["oop_c1", "oop_c2"]} text="Заповніть висновок." />
        {lv < 5 ? (
          <>
            <WordBank id="oop_c1" text="Опір провідника від сили струму й напруги [___]." words={lv === 3 ? ["не залежить", "залежить", "зростає"] : ["не залежить", "залежить"]} />
            <WordBank id="oop_c2" text="Опір знаходять за формулою R = [___]." words={["U : I", "U · I"]} />
            {lv === 3 && <p>Опір мого резистора R ≈ <Cell id="oop_c_R" /> Ом.</p>}
            <OopFree />
          </>
        ) : (
          <>
            <Choice id="oop_c1" question="Напругу міряють…" options={["вольтметром", "амперметром"]} />
            <Choice id="oop_c2" question="Силу струму міряють…" options={["амперметром", "вольтметром"]} />
          </>
        )}
      </Section>
      <OopSelf />
    </LabForm>
  );
}

/* ======================= № 7. Послідовне з’єднання ======================= */

const S_GRADING = makeOopGrading(
  { data: "записано сили струму в трьох місцях і напруги", calc: "сума напруг U₁ + U₂ (рівень 3 — ще й опори)" },
  {
    3: "Струм у 3 місцях, напруги, опори R₁, R₂, R, тест із 5 питань, схема, висновок із пропусками.",
    4: "Струм у 3 місцях, напруги та їх сума за прикладом, тест із 4 питань, схема за зразком, банк слів.",
    5: "Струм у 2 місцях і напруги з дорослим, тест із 3 питань, схема за зразком, вибір відповіді.",
  },
);

function sTests(v: OopVariant, lv: Lv): TestQuestion[] {
  if (lv === 5) return [...lv5Electric, tq("Ялинкова гірлянда: одна лампочка згоріла — інші…", [{ text: "гаснуть", emoji: "🌑" }, { text: "світять", emoji: "💡" }], 0, "Лампочки одна за одною.", "У послідовному колі гаснуть усі.")];
  if (lv === 4)
    return [
      tq("Сила струму в послідовному колі…", ["скрізь однакова", "різна", "нуль"], 0, "Струм іде одним шляхом.", "Скрізь однакова."),
      tq("U₁ = 2 В, U₂ = 3 В. U = ?", ["5 В", "6 В", "1 В"], 0, "Напруги додаються.", "5 В."),
      meterQ(lv),
      ...variantQ(v, lv, tq("Що робимо перед переставлянням амперметра?", ["розмикаємо ключ", "нічого", "збільшуємо напругу"], 0, "Безпека.", "Розмикаємо ключ.")),
    ];
  return [
    tq("Послідовне з’єднання: I = …", ["I₁ = I₂", "I₁ + I₂", "I₁ − I₂", "0"], 0, "Струм іде одним шляхом.", "I = I₁ = I₂."),
    tq("Загальна напруга U = …", ["U₁ + U₂", "U₁ − U₂", "U₁ · U₂", "U₁"], 0, "Напруги додаються.", "U = U₁ + U₂."),
    tq("R₁ = 4 Ом, R₂ = 6 Ом. R = ?", ["10 Ом", "24 Ом", "2,4 Ом", "2 Ом"], 0, "Опори додаються.", "10 Ом."),
    meterQ(lv),
    ...variantQ(v, lv, tq("Що робимо перед переставлянням амперметра?", cut(lv, ["розмикаємо ключ", "нічого", "збільшуємо напругу", "торкаємося проводів"]), 0, "Безпека.", "Розмикаємо ключ.")),
  ];
}

export function OopSeries({ variant, media }: { variant: OopVariant; media?: ReactNode }) {
  const lv = useLv();
  const places = lv === 5 ? [["I1", "між джерелом і R₁"], ["I", "біля джерела"]] : [["I1", "між джерелом і R₁"], ["I2", "між R₁ і R₂"], ["I", "біля джерела"]];
  return (
    <LabForm sheetName={oopSheet("Послідовне з’єднання", variant)} oopGrading={S_GRADING}>
      <StudentBlock />
      <OopIntro
        steps={["Складіть коло з двох резисторів, увімкнених один за одним.", "Виміряйте силу струму в різних місцях кола.", "Виміряйте напругу на R₁, на R₂ і на обох.", "Запишіть числа."]}
        steps5={["Скласти коло", "Поміряти струм", "Поміряти напругу", "Записати числа"]}
      >
        <p>Резистори з’єднані <strong>послідовно</strong> — один за одним. Перевіряємо: чи однаковий струм у різних місцях і чи додаються напруги.</p>
      </OopIntro>
      <Section title="Експеримент">
        <Need ids={[...places.map((p) => p[0]), "U1", "U2", "U"]} text="Запишіть сили струму й напруги." />
        <OopMedia variant={variant} media={media} />
        <p><strong>Сила струму</strong></p>
        {places.map(([id, name]) => <p key={id}>{name}: {id.replace("I1", "I₁").replace("I2", "I₂")} = <Cell id={id} /> А</p>)}
        <p><strong>Напруга</strong></p>
        <p>На R₁: U₁ = <Cell id="U1" /> В; на R₂: U₂ = <Cell id="U2" /> В; на обох: U = <Cell id="U" /> В</p>
      </Section>
      <Section title="Обчислення">
        <Need ids={lv === 5 ? ["oop_cmp"] : lv === 4 ? ["Usum"] : ["Usum", "R1", "R2", "R"]} text="Виконайте кроки обчислень." />
        {lv < 5 ? <OopExample>U₁ = 1,7 В, U₂ = 2,5 В. U₁ + U₂ = 4,2 В. R₁ = 1,7 : 0,42 ≈ 4 Ом.</OopExample> : <p>Порівняйте разом із дорослим.</p>}
        {lv < 5 && <p>Крок 1. U₁ + U₂ = <Cell id="Usum" /> В</p>}
        {lv === 3 && (
          <>
            <p>Крок 2. R₁ = U₁ : I = <Cell id="R1" /> Ом; R₂ = U₂ : I = <Cell id="R2" /> Ом</p>
            <p>Крок 3. R = U : I = <Cell id="R" /> Ом</p>
          </>
        )}
        <Choice id="oop_cmp" question="Сила струму в різних місцях кола…" options={["однакова", "різна"]} />
      </Section>
      <OopScheme
        variant={variant}
        blocks={{ 3: ["battery", "key", "ammeter", "resistor", "voltmeter", "wire"], 4: ["battery", "key", "ammeter", "resistor", "wire"], 5: ["battery", "key", "resistor", "wire"] }}
        labels={["R₁", "R₂", "амперметр", "ключ"]}
        ghost={loop([{ t: "key", x: 160, y: Y0, half: 28 }, { t: "ammeter", x: 240, y: Y0, half: 32 }, { t: "resistor", x: 340, y: Y0, half: 38 }, { t: "resistor", x: 450, y: Y0, half: 38 }], [], [{ t: "battery", x: X0, y: 175, half: 22 }])}
      />
      <OopTestSection questions={sTests(variant, lv)} />
      <Section title="Висновок">
        <Need ids={["oop_c1", "oop_c2"]} text="Заповніть висновок." />
        {lv < 5 ? (
          <>
            <WordBank id="oop_c1" text="У послідовному колі сила струму [___]." words={lv === 3 ? ["однакова скрізь", "різна", "нуль"] : ["однакова скрізь", "різна"]} />
            <WordBank id="oop_c2" text="Загальна напруга дорівнює [___] напруг на резисторах." words={["сумі", "різниці"]} />
            <OopFree />
          </>
        ) : (
          <>
            <Choice id="oop_c1" question="Струм у різних місцях кола…" options={["однаковий", "різний"]} />
            <Choice id="oop_c2" question="Резистори з’єднані…" options={["один за одним", "поруч"]} />
          </>
        )}
      </Section>
      <OopSelf />
    </LabForm>
  );
}

/* ======================= № 8. Паралельне з’єднання ======================= */

const P_GRADING = makeOopGrading(
  { data: "записано напругу й сили струму I, I₁, I₂", calc: "сума I₁ + I₂ (рівень 3 — ще й опори)" },
  {
    3: "Напруга, три сили струму, опори, тест із 5 питань, схема, висновок із пропусками.",
    4: "Напруга, три сили струму та їх сума за прикладом, тест із 4 питань, схема за зразком, банк слів.",
    5: "Покази з дорослим, тест із 3 питань, схема за зразком, вибір відповіді.",
  },
);

function pTests(v: OopVariant, lv: Lv): TestQuestion[] {
  if (lv === 5) return [...lv5Electric, tq("Удома одна лампа згоріла — інші…", [{ text: "світять", emoji: "💡" }, { text: "гаснуть", emoji: "🌑" }], 0, "Удома лампи з’єднані паралельно.", "Інші світять.")];
  const vq = variantQ(v, lv, tq("Де вмикають вольтметр?", cut(lv, ["паралельно до ламп", "послідовно з лампою", "замість ключа", "ніде"]), 0, "Він міряє напругу.", "Паралельно до ламп."));
  if (lv === 4)
    return [
      tq("Паралельне з’єднання: I = …", ["I₁ + I₂", "I₁ = I₂", "I₁ − I₂"], 0, "Струм розгалужується.", "I = I₁ + I₂."),
      tq("I₁ = 0,4 А, I₂ = 0,3 А. I = ?", ["0,7 А", "0,1 А", "0,12 А"], 0, "Додайте.", "0,7 А."),
      tq("Напруга на лампах…", ["однакова", "різна", "нуль"], 0, "Лампи підключені до тих самих точок.", "Однакова."),
      ...vq,
    ];
  return [
    tq("У нерозгалуженій частині кола I = …", ["I₁ · I₂", "I₁ + I₂", "I₁ − I₂", "I₁ : I₂"], 1, "Струм розгалужується.", "I = I₁ + I₂."),
    tq("Напруга на паралельних лампах…", ["однакова", "додається", "різна", "нуль"], 0, "Ті самі точки підключення.", "Однакова."),
    tq("Загальний опір паралельних ламп…", ["менший від опору кожної", "більший від кожної", "дорівнює сумі", "нуль"], 0, "Струму більше шляхів.", "Менший від опору кожної."),
    meterQ(lv),
    ...vq,
  ];
}

export function OopParallel({ variant, media }: { variant: OopVariant; media?: ReactNode }) {
  const lv = useLv();
  const ghost = loop(
    [{ t: "key", x: 160, y: Y0, half: 28 }, { t: "ammeter", x: 250, y: Y0, half: 32 }],
    [{ t: "lamp", x: X1, y: 175, half: 32 }],
    [{ t: "battery", x: X0, y: 175, half: 22 }],
    [
      wire(380, Y0, 380, 175 - 32), { t: "lamp", x: 380, y: 175, r: 90, s: 1 }, wire(380, 175 + 32, 380, Y1),
    ],
  );
  return (
    <LabForm sheetName={oopSheet("Паралельне з’єднання", variant)} oopGrading={P_GRADING}>
      <StudentBlock />
      <OopIntro
        steps={["Складіть коло з двох ламп, увімкнених поруч (паралельно).", "Виміряйте напругу U на лампах.", "Виміряйте силу струму I до розгалуження, I₁ у лампі 1, I₂ у лампі 2.", "Запишіть числа."]}
        steps5={["Скласти коло", "Поміряти напругу", "Поміряти струми", "Записати числа"]}
      >
        <p>Лампи з’єднані <strong>паралельно</strong> — кожна має свій шлях. Перевіряємо: чи дорівнює струм до розгалуження сумі струмів у лампах.</p>
      </OopIntro>
      <Section title="Експеримент">
        <Need ids={["U", "I", "I1", "I2"]} text="Запишіть напругу й сили струму." />
        <OopMedia variant={variant} media={media} />
        <LabTable>
          <thead><tr>{["U, В", "I, А", "I₁, А", "I₂, А"].map((h, i) => <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>)}</tr></thead>
          <tbody><tr><Td><Cell id="U" /></Td><Td><Cell id="I" /></Td><Td><Cell id="I1" /></Td><Td><Cell id="I2" /></Td></tr></tbody>
        </LabTable>
      </Section>
      <Section title="Обчислення">
        <Need ids={lv === 5 ? ["oop_cmp"] : lv === 4 ? ["Isum"] : ["Isum", "R1", "R2", "R"]} text="Виконайте кроки обчислень." />
        {lv < 5 ? <OopExample>I₁ = 0,42 А, I₂ = 0,28 А. I₁ + I₂ = 0,7 А. R₁ = 4,2 : 0,42 = 10 Ом.</OopExample> : <p>Порівняйте разом із дорослим.</p>}
        {lv < 5 && <p>Крок 1. I₁ + I₂ = <Cell id="Isum" /> А</p>}
        {lv === 3 && (
          <>
            <p>Крок 2. R₁ = U : I₁ = <Cell id="R1" /> Ом; R₂ = U : I₂ = <Cell id="R2" /> Ом</p>
            <p>Крок 3. R = U : I = <Cell id="R" /> Ом</p>
          </>
        )}
        <Choice id="oop_cmp" question="Струм до розгалуження порівняно зі струмом у лампі…" options={["більший", "менший"]} />
      </Section>
      <OopScheme
        variant={variant}
        blocks={{ 3: ["battery", "key", "ammeter", "lamp", "voltmeter", "wire"], 4: ["battery", "key", "ammeter", "lamp", "wire"], 5: ["battery", "key", "lamp", "wire"] }}
        labels={["лампа 1", "лампа 2", "амперметр", "ключ"]}
        ghost={ghost}
      />
      <OopTestSection questions={pTests(variant, lv)} />
      <Section title="Висновок">
        <Need ids={["oop_c1", "oop_c2"]} text="Заповніть висновок." />
        {lv < 5 ? (
          <>
            <WordBank id="oop_c1" text="Струм до розгалуження дорівнює [___] струмів у лампах." words={["сумі", "різниці"]} />
            <WordBank id="oop_c2" text="Загальний опір паралельних ламп [___] від опору кожної." words={lv === 3 ? ["менший", "більший", "такий самий"] : ["менший", "більший"]} />
            <OopFree />
          </>
        ) : (
          <>
            <Choice id="oop_c1" question="Лампи з’єднані…" options={["поруч, кожна своїм шляхом", "одна за одною"]} />
            <Choice id="oop_c2" question="Струм до розгалуження…" options={["більший", "менший"]} />
          </>
        )}
      </Section>
      <OopSelf />
    </LabForm>
  );
}

/* ======================= № 9. Потужність ======================= */

const W_GRADING = makeOopGrading(
  { data: "записано покази амперметра й вольтметра", calc: "фактична потужність P = U · I (рівень 3 — ще й номінальна)" },
  {
    3: "2 досліди, фактична й номінальна потужність, тест із 5 питань, схема, висновок із пропусками.",
    4: "2 досліди, потужність за прикладом, тест із 4 питань, схема за зразком, банк слів.",
    5: "1 дослід з дорослим, тест із 3 питань, схема за зразком, вибір відповіді.",
  },
);

function wTests(v: OopVariant, lv: Lv): TestQuestion[] {
  if (lv === 5) return [...lv5Electric, tq("Яскравіше світить лампа, коли струм…", [{ text: "більший", emoji: "🔆" }, { text: "менший", emoji: "🔅" }], 0, "Більше енергії.", "Більший.")];
  const vq = variantQ(v, lv, meterQ(lv));
  if (lv === 4)
    return [
      tq("Як знайти потужність?", ["P = U · I", "P = U : I", "P = U + I"], 0, "Напругу множать на силу струму.", "P = U · I."),
      tq("U = 3 В, I = 0,3 А. P = ?", ["0,9 Вт", "10 Вт", "3,3 Вт"], 0, "3 · 0,3.", "0,9 Вт."),
      tq("Потужність вимірюють у…", ["ватах", "омах", "кілограмах"], 0, "Позначка Вт.", "У ватах."),
      ...vq,
    ];
  return [
    tq("Потужність — це…", ["P = U · I", "P = U : I", "P = I : U", "P = U − I"], 0, "Напругу множать на силу струму.", "P = U · I."),
    tq("Номінальна напруга лампи — це…", ["напруга, на яку вона розрахована", "найменша напруга", "напруга батарейки", "0 В"], 0, "Написана на лампі.", "Напруга, на яку розрахована лампа."),
    tq("U = 3,5 В, I = 0,28 А. P ≈ ?", ["1 Вт", "12,5 Вт", "3,8 Вт", "0,08 Вт"], 0, "3,5 · 0,28.", "≈ 1 Вт."),
    tq("Реостатом збільшили струм. Лампа…", ["світить яскравіше", "гасне", "не змінюється", "охолоджується"], 0, "Більша потужність.", "Світить яскравіше."),
    ...vq,
  ];
}

export function OopPower({ variant, media }: { variant: OopVariant; media?: ReactNode }) {
  const lv = useLv();
  const trials = lv === 5 ? [1] : [1, 2];
  const ids = (p: string) => trials.map((n) => `${p}${n}`);
  return (
    <LabForm sheetName={oopSheet("Потужність струму", variant)} oopGrading={W_GRADING}>
      <StudentBlock />
      <OopIntro
        steps={["Складіть коло з лампою та реостатом.", "Замкніть ключ. Запишіть U і I.", "Пересуньте повзунок реостата, щоб напруга стала ближчою до 3,5 В.", "Знову запишіть U і I."]}
        steps5={["Скласти коло", "Замкнути ключ", "Записати покази", "Пересунути повзунок"]}
      >
        <p>Лампа світить завдяки електричному струму. Множимо напругу на силу струму — отримуємо <strong>потужність P</strong>.</p>
      </OopIntro>
      <Section title="Експеримент">
        <Need ids={[...ids("U"), ...ids("I")]} text="Запишіть покази приладів." />
        <OopMedia variant={variant} media={media} />
        <LabTable>
          <thead><tr>{["Дослід", "Напруга U, В", "Сила струму I, А"].map((h, i) => <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>)}</tr></thead>
          <tbody>{trials.map((n) => <tr key={n}><Td>{n}</Td><Td><Cell id={`U${n}`} /></Td><Td><Cell id={`I${n}`} /></Td></tr>)}</tbody>
        </LabTable>
      </Section>
      <Section title="Обчислення">
        <Need ids={lv === 5 ? ["P1"] : lv === 4 ? ids("P") : [...ids("P"), "Pn"]} text="Обчисліть потужність." />
        {lv < 5 ? <OopExample>U = 3 В, I = 0,3 А. P = 3 · 0,3 = 0,9 Вт.</OopExample> : <p>Помножте разом із дорослим.</p>}
        {trials.map((n) => <p key={n}>Дослід {n}: P = U · I = <Cell id={`P${n}`} /> Вт</p>)}
        {lv === 3 && <p>Номінальна потужність лампи (3,5 В; 0,28 А): P ном = <Cell id="Pn" /> Вт</p>}
      </Section>
      <OopScheme variant={variant} blocks={BLOCKS_AV("lamp", true)} labels={["лампа", "реостат", "амперметр", "вольтметр"]} ghost={AV_GHOST("lamp", true)} />
      <OopTestSection questions={wTests(variant, lv)} />
      <Section title="Висновок">
        <Need ids={["oop_c1", "oop_c2"]} text="Заповніть висновок." />
        {lv < 5 ? (
          <>
            <WordBank id="oop_c1" text="Потужність знаходять за формулою P = [___]." words={["U · I", "U : I"]} />
            <WordBank id="oop_c2" text="Чим більша напруга на лампі, тим [___] її потужність." words={lv === 3 ? ["більша", "менша", "незмінна"] : ["більша", "менша"]} />
            <OopFree />
          </>
        ) : (
          <>
            <Choice id="oop_c1" question="Лампа світить, коли коло…" options={["замкнене", "розімкнене"]} />
            <Choice id="oop_c2" question="Потужність вимірюють у…" options={["ватах", "метрах"]} />
          </>
        )}
      </Section>
      <OopSelf />
    </LabForm>
  );
}

/* ======================= № 10. ККД нагрівника ======================= */

const H_GRADING = makeOopGrading(
  { data: "записано масу й температури води, силу струму, напругу, час", calc: "корисна й повна кількість теплоти, ККД" },
  {
    3: "Вода, прилади й час, Q корисна, Q повна, ККД, тест із 5 питань, схема, висновок із пропусками.",
    4: "Вода, прилади й час, Q корисна й Q повна за прикладом, тест із 4 питань, схема за зразком, банк слів.",
    5: "Температури з дорослим, тест із 3 питань, схема за зразком, вибір відповіді.",
  },
);

function hTests(v: OopVariant, lv: Lv): TestQuestion[] {
  if (lv === 5) return [...lv5Electric, tq("Електричний чайник воду…", [{ text: "нагріває", emoji: "♨️" }, { text: "заморожує", emoji: "🧊" }], 0, "Струм нагріває спіраль.", "Нагріває.")];
  const vq = variantQ(v, lv, tq("Чому спіраль не можна вмикати без води?", cut(lv, ["вона перегріється", "вона замерзне", "амперметр зламається", "нічого не станеться"]), 0, "Тепло нікуди не дінеться.", "Спіраль перегріється."));
  if (lv === 4)
    return [
      tq("Повна теплота: Q = …", ["U · I · τ", "U · I", "c · m"], 0, "Множимо ще й на час.", "Q повна = U · I · τ."),
      tq("10 хв — це…", ["600 с", "10 с", "60 с"], 0, "1 хв = 60 с.", "600 с."),
      tq("ККД нагрівника…", ["менший від 100 %", "більший від 100 %", "рівно 100 %"], 0, "Тепло йде й у повітря.", "Менший від 100 %."),
      ...vq,
    ];
  return [
    tq("Корисна теплота — тепло, яке отримала…", ["вода", "спіраль", "лампа", "батарейка"], 0, "Ми нагріваємо воду.", "Вода: Q кор = c · m · Δt."),
    tq("Повна теплота Q = …", ["U · I · τ", "U : I", "c · m · Δt", "I · τ"], 0, "Робота струму.", "Q повна = U · I · τ."),
    tq("Q кор = 3000 Дж, Q повна = 4000 Дж. ККД?", ["75 %", "133 %", "25 %", "7 %"], 0, "3000 : 4000 · 100 %.", "75 %."),
    tq("10 хв = …", ["600 с", "100 с", "10 с", "60 с"], 0, "10 · 60.", "600 с."),
    ...vq,
  ];
}

export function OopHeater({ variant, media }: { variant: OopVariant; media?: ReactNode }) {
  const lv = useLv();
  return (
    <LabForm sheetName={oopSheet("ККД нагрівника", variant)} oopGrading={H_GRADING}>
      <StudentBlock />
      <OopIntro
        steps={["Налийте воду в калориметр. Запишіть масу m і температуру t₀.", "Замкніть коло. Запишіть I і U.", "Через 10 хв розімкніть коло.", "Перемішайте воду й запишіть температуру t."]}
        steps5={["Налити воду", "Замкнути коло", "Почекати 10 хвилин", "Записати температуру"]}
      >
        <p>Струм нагріває спіраль, а спіраль — воду. Частина тепла йде в повітря. Порівнюємо тепло, яке отримала вода, з роботою струму — це <strong>ККД</strong>.</p>
      </OopIntro>
      <Section title="Експеримент">
        <Need ids={["t0", "t", ...(lv < 5 ? ["m", "I", "U"] : [])]} text="Запишіть дані досліду." />
        <OopMedia variant={variant} media={media} />
        {lv < 5 && <p>Маса води m = <Cell id="m" /> кг (150 мл = 0,15 кг)</p>}
        <p>Початкова температура t₀ = <Cell id="t0" /> °C; кінцева t = <Cell id="t" /> °C</p>
        {lv < 5 && <p>Сила струму I = <Cell id="I" /> А; напруга U = <Cell id="U" /> В; час τ = 600 с</p>}
      </Section>
      <Section title="Обчислення">
        <Need ids={lv === 5 ? ["oop_cmp"] : lv === 4 ? ["Qk", "Qp"] : ["Qk", "Qp", "eta"]} text="Виконайте кроки обчислень." />
        {lv < 5 ? <OopExample>m = 0,15 кг, t₀ = 20, t = 24 → Q кор = 4200 · 0,15 · 4 = 2520 Дж. U = 3,8 В, I = 1,5 А → Q повна = 3,8 · 1,5 · 600 = 3420 Дж. ККД ≈ 74 %.</OopExample> : <p>Порівняйте температури разом із дорослим.</p>}
        {lv < 5 && (
          <>
            <p>Крок 1. Q кор = 4200 · m · (t − t₀) = <Cell id="Qk" /> Дж</p>
            <p>Крок 2. Q повна = U · I · 600 = <Cell id="Qp" /> Дж</p>
            {lv === 3 && <p>Крок 3. ККД = Q кор : Q повна · 100 % = <Cell id="eta" /> %</p>}
          </>
        )}
        <Choice id="oop_cmp" question="Вода після досліду…" options={["нагрілася", "остигла"]} />
      </Section>
      <OopScheme
        variant={variant}
        blocks={{ 3: ["battery", "key", "ammeter", "resistor", "voltmeter", "wire", "calorimeter", "thermometer"], 4: ["battery", "key", "ammeter", "resistor", "voltmeter", "wire"], 5: ["battery", "key", "ammeter", "resistor", "wire"] }}
        blockNames={{ resistor: "Нагрівник" }}
        labels={["нагрівник", "амперметр", "вольтметр", "калориметр"]}
        ghost={AV_GHOST("resistor", false)}
      />
      <OopTestSection questions={hTests(variant, lv)} />
      <Section title="Висновок">
        <Need ids={["oop_c1", "oop_c2"]} text="Заповніть висновок." />
        {lv < 5 ? (
          <>
            <WordBank id="oop_c1" text="Електричний струм [___] воду." words={["нагріває", "охолоджує"]} />
            <WordBank id="oop_c2" text="ККД нагрівника менший від 100 %, бо частина тепла йде на [___]." words={lv === 3 ? ["нагрівання повітря й калориметра", "освітлення", "ніщо"] : ["нагрівання повітря й калориметра", "ніщо"]} />
            {lv === 3 && <p>ККД мого нагрівника ≈ <Cell id="oop_c_eta" /> %.</p>}
            <OopFree />
          </>
        ) : (
          <>
            <Choice id="oop_c1" question="Вода нагрілася завдяки…" options={["струму", "льоду"]} />
            <Choice id="oop_c2" question="Час я міряв(ла)…" options={["годинником", "лінійкою"]} />
          </>
        )}
      </Section>
      <OopSelf />
    </LabForm>
  );
}
