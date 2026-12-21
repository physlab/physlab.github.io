import { LabForm, Need, StudentBlock, Cell, Answer, LabTable, HeaderCell, Td } from "./lab-form";
import { Section } from "./lab-shell";
import { Choice, OrderSteps, WordBank } from "./oop";
import { OopTest, type TestQuestion } from "./oop-test";
import { BlockBuilder, type GhostItem } from "./block-builder";
import { FloatBench } from "./float-bench";
import { OopMedia, oopSheet, type OopVariant } from "./oop-kit";
import type { ReactNode } from "react";

import { useOopLevel } from "./oop-context";
import { OOP_GRADING_FLOATING } from "@/labs/grading";

/* Лабораторна робота № 10, варіант 4 — адаптований бланк (рівні 3, 4, 5). */

const q = (text: string, options: TestQuestion["options"], correct: number, hint: string, explain: string): TestQuestion =>
  ({ q: text, options, correct, hint, explain });

const TESTS: Record<3 | 4 | 5, TestQuestion[]> = {
  3: [
    q("Яка сила виштовхує тіло з води?", ["тяжіння", "Архімеда", "тертя", "пружності"], 1, "Її відкрив давньогрецький вчений.", "Це сила Архімеда."),
    q("Густина тіла більша за густину води. Тіло…", ["плаває зверху", "зависає", "тоне", "зникає"], 2, "Згадайте повну пробірку.", "Таке тіло тоне."),
    q("Як знайти густину?", ["m : V", "m · V", "V : m", "m + V"], 0, "Масу і об’єм треба поділити.", "ρ = m : V."),
    q("Густина тіла 0,7 г/см³. У воді воно…", ["тоне", "стоїть на дні", "зависає", "плаває на поверхні"], 3, "Порівняйте з 1.", "0,7 менше за 1."),
    q("m = 40 г, V = 20 см³. Густина?", ["0,5 г/см³", "2 г/см³", "60 г/см³", "800 г/см³"], 1, "Поділіть масу на об’єм.", "40 : 20 = 2."),
  ],
  4: [
    q("Яка сила виштовхує тіло з води?", ["Архімеда", "тяжіння", "тертя"], 0, "Напрямлена вгору.", "Це сила Архімеда."),
    q("Важка пробірка у воді…", ["плаває", "тоне", "зависає"], 1, "Згадайте дослід 1.", "Вона тоне."),
    q("Як знайти густину?", ["m + V", "m · V", "m : V"], 2, "Це ділення.", "ρ = m : V."),
    q("m = 10 г, V = 20 см³. Густина?", ["2 г/см³", "0,5 г/см³", "30 г/см³"], 1, "10 : 20.", "0,5 г/см³."),
  ],
  5: [
    q("Важкий камінь у воді…", [{ text: "тоне", emoji: "⬇️" }, { text: "плаває", emoji: "⬆️" }], 0, "Уявіть камінь у річці.", "Камінь тоне."),
    q("М’яч у воді…", [{ text: "тоне", emoji: "⬇️" }, { text: "плаває", emoji: "⬆️" }], 1, "Уявіть м’яч у басейні.", "М’яч плаває."),
    q("Чим міряють масу?", [{ text: "лінійкою", emoji: "📏" }, { text: "годинником", emoji: "⏰" }, { text: "терезами", emoji: "⚖️" }], 2, "На них зважують.", "Масу міряють терезами."),
  ],
};

const GHOST: GhostItem[] = [
  { t: "beaker", x: 250, y: 238, r: 0, s: 1 },
  { t: "body", x: 250, y: 250, r: 0, s: 1 },
];

export function OopFloating({ variant = "model", media }: { variant?: OopVariant; media?: ReactNode } = {}) {
  const model = variant === "model";
  const photo = variant === "instruments" ? "фото установки" : "знімок екрана";
  const level = useOopLevel();
  const lv: 3 | 4 | 5 = level === 5 ? 5 : level === 4 ? 4 : 3;
  const trials = lv === 5
    ? [{ n: 1, sand: "Багато" }, { n: 3, sand: "Мало" }]
    : [{ n: 1, sand: "Багато" }, { n: 2, sand: "Середньо" }, { n: 3, sand: "Мало" }];
  const ids = (p: string) => trials.map((t) => `${p}${t.n}`);

  return (
    <LabForm sheetName={model ? "Умови плавання тіл (модель, ООП)" : oopSheet("Умови плавання тіл", variant)} oopGrading={OOP_GRADING_FLOATING}>
      <StudentBlock />

      <Section title="Що ми робимо">
        <p>Ми насипаємо пісок у пробірку й опускаємо її у воду. Дивимось: вона тоне чи плаває.</p>
        {lv < 5 ? (
          <ol className="list-decimal space-y-1 pl-6">
            <li>{model ? "Оберіть, скільки піску." : "Насипте в пробірку пісок."}</li>
            <li>Опустіть пробірку у воду. Подивіться, що з нею.</li>
            <li>Витягніть і покладіть на терези. Прочитайте масу.</li>
          </ol>
        ) : (
          <OrderSteps id="oop_steps" steps={["Насипати пісок", "Опустити у воду", "Витягти й протерти", "Зважити"]} />
        )}
      </Section>

      <Section title="Експеримент">
        <Need ids={[...ids("m"), ...ids("phen"), ...(model ? [] : ["Vp"])]} text="Впишіть маси та оберіть, що сталося з пробіркою." />
        {model ? <FloatBench simple /> : <OopMedia variant={variant} media={media} />}
        {model ? (
          <p>Об’єм пробірки V = 20 см³.</p>
        ) : (
          <p>Об’єм пробірки V = (вода з пробіркою) − (вода без пробірки) = <Cell id="Vp" /> см³</p>
        )}
        <LabTable>
          <thead>
            <tr>{["Піску", "m, г"].map((h, i) => <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>)}</tr>
          </thead>
          <tbody>
            {trials.map((t) => (
              <tr key={t.n}><Td>{t.sand}</Td><Td><Cell id={`m${t.n}`} /></Td></tr>
            ))}
          </tbody>
        </LabTable>
        {trials.map((t) => (
          <Choice key={t.n} id={`phen${t.n}`} question={`${t.sand} піску. Пробірка…`}
            options={["тоне", "плаває всередині", "плаває зверху"]} />
        ))}
      </Section>

      <Section title="Обчислення">
        <Need ids={ids("rho")} text="Обчисліть густину пробірки." />
        {lv < 5 && (
          <p className="rounded-xl bg-muted/60 px-3 py-2 text-base">
            <strong>Приклад.</strong> m = 40 г, V = 20 см³. ρ = 40 : 20 = 2 г/см³.
          </p>
        )}
        {lv === 5 && <p>Рахуйте разом із дорослим.</p>}
        {trials.map((t) => (
          <p key={t.n}>{t.sand} піску: ρ = m : {model ? "20" : "V"} = <Cell id={`rho${t.n}`} /> г/см³</p>
        ))}
        <p>Густина води — 1 г/см³.</p>
      </Section>

      <Section title="Схема установки">
        <p>Складіть схему з блоків.{lv >= 4 && " Світлі блоки — це зразок."} Можна додати {photo}.</p>
        <Need ids={["oop_scheme"]} or="figure img" text="Складіть схему або додайте знімок екрана." />
        <BlockBuilder
          id="oop_scheme"
          label="Схема установки з блоків"
          photoLabel={variant === "instruments" ? "Фото установки" : "Знімок екрана"}
          blocks={lv === 3 ? ["beaker", "body", "arrow"] : ["beaker", "body"]}
          blockNames={{ beaker: "Циліндр з водою", body: "Пробірка", arrow: "Сила" }}
          labels={lv === 3 ? ["вода", "пробірка", "сила тяжіння", "сила Архімеда"] : ["вода", "пробірка"]}
          ghost={lv >= 4 ? GHOST : undefined}
          ghostDefault={lv >= 4}
          pencil={lv === 3}
          customText={lv === 3}
        />
      </Section>

      <Section title="Тест: перевір себе">
        <Need ids={["oop_test_result"]} text="Дайте відповіді й натисніть «Перевірити тест»." />
        <OopTest id="oop_test" questions={TESTS[lv]} />
      </Section>

      <Section title="Висновок">
        <Need ids={["oop_c1", "oop_c2"]} text="Заповніть висновок." />
        {lv < 5 ? (
          <>
            <WordBank id="oop_c1" text="Тіло тоне, коли його густина [___] за густину води." words={["більша", "менша"]} />
            <WordBank id="oop_c2" text="Тіло плаває на поверхні, коли його густина [___] за густину води." words={["менша", "більша"]} />
            <WordBank id="oop_c3" text="Тіло плаває всередині, коли густини [___]." words={["однакові", "різні"]} />
            {lv === 3 && (<><p>Своїми словами (за бажанням):</p><Answer id="oop_c_free" rows={3} /></>)}
          </>
        ) : (
          <>
            <Choice id="oop_c1" question="Важка пробірка…" options={["тоне", "плаває"]} />
            <Choice id="oop_c2" question="Легка пробірка…" options={["тоне", "плаває"]} />
          </>
        )}
      </Section>

      <Section title="Моя самооцінка">
        <p className="text-sm text-muted-foreground">Ці відповіді не впливають на оцінку.</p>
        <Choice id="oop_self1" question="⭐ Що вийшло найкраще?" options={["вимірювання", "схема", "тест"]} />
        <Choice id="oop_self2" question="☆ З чим потрібна допомога?" options={["рахувати", "писати", "нічого"]} />
      </Section>
    </LabForm>
  );
}
