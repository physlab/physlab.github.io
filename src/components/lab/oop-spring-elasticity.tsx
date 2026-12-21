import { LabForm, Need, StudentBlock, Cell, Answer, LabTable, HeaderCell, Td } from "./lab-form";
import { Figure, Section } from "./lab-shell";
import { Choice, OrderSteps, WordBank } from "./oop";
import { OopTest, type TestQuestion } from "./oop-test";
import { BlockBuilder, type GhostItem } from "./block-builder";
import { CordBench } from "./cord-bench";
import { OopMedia, oopSheet, type OopVariant } from "./oop-kit";
import type { ReactNode } from "react";

import { useOopLevel } from "./oop-context";
import { OOP_GRADING_SPRING } from "@/labs/grading";
import scheme from "@/assets/spring-elasticity-deformed.png";

/* Лабораторна робота № 6, варіант 4 — адаптований бланк (рівні 3, 4, 5). */

const q = (text: string, options: TestQuestion["options"], correct: number, hint: string, explain: string): TestQuestion =>
  ({ q: text, options, correct, hint, explain });

const TESTS: Record<3 | 4 | 5, TestQuestion[]> = {
  3: [
    q("Що таке деформація?", ["зміна кольору", "зміна форми або розмірів тіла", "зміна маси", "рух тіла"], 1, "Подумайте, що сталося зі шнуром.", "Деформація — зміна форми або розмірів."),
    q("Шнур повернувся до початкової довжини. Яка це деформація?", ["пластична", "теплова", "пружна", "це не деформація"], 2, "Форма відновилась.", "Така деформація пружна."),
    q("Як знайти видовження?", ["l − l₀", "l + l₀", "l₀ : l", "l · l₀"], 0, "На скільки шнур став довшим?", "x = l − l₀."),
    q("Тягарців стало більше. Що з видовженням?", ["зменшилось", "не змінилось", "зникло", "збільшилось"], 3, "Згадайте дослід.", "Більша сила — більше видовження."),
    q("F = 3 Н, x = 0,06 м. Чому дорівнює k?", ["18 Н/м", "50 Н/м", "5 Н/м", "0,02 Н/м"], 1, "Силу поділіть на видовження.", "k = 3 : 0,06 = 50 Н/м."),
  ],
  4: [
    q("Яка сила виникає в розтягнутому шнурі?", ["тертя", "пружності", "Архімеда"], 1, "Шнур пружний.", "Це сила пружності."),
    q("Пружна деформація — це коли тіло…", ["залишається довгим", "рветься", "повертає свою форму"], 2, "Згадайте, що було після зняття тягарця.", "Тіло повертає форму."),
    q("Видовження — це…", ["l − l₀", "l + l₀", "l · l₀"], 0, "На скільки стало довше?", "Це l − l₀."),
    q("F = 2 Н, x = 0,1 м. k = ?", ["0,2 Н/м", "20 Н/м", "2 Н/м"], 1, "k = F : x.", "2 : 0,1 = 20 Н/м."),
  ],
  5: [
    q("Повісили тягарець. Шнур став…", [{ text: "довшим", emoji: "↕️" }, { text: "коротшим", emoji: "🤏" }], 0, "Згадайте дослід.", "Шнур розтягнувся."),
    q("Зняли тягарець. Шнур…", [{ text: "залишився довгим", emoji: "🧵" }, { text: "повернувся", emoji: "↩️" }], 1, "Подивіться на позначку l₀.", "Шнур повернувся."),
    q("Чим міряють довжину?", [{ text: "терезами", emoji: "⚖️" }, { text: "годинником", emoji: "⏰" }, { text: "лінійкою", emoji: "📏" }], 2, "На ньому є сантиметри.", "Довжину міряють лінійкою."),
  ],
};

const GHOST: GhostItem[] = [
  { t: "stand", x: 130, y: 215, r: 0, s: 1 },
  { t: "cord", x: 152, y: 218, r: 0, s: 1 },
  { t: "body", x: 152, y: 290, r: 0, s: 1 },
  { t: "tape", x: 260, y: 260, r: 90, s: 1 },
];

const BLOCKS_BY_LEVEL = {
  3: ["stand", "cord", "body", "tape", "arrow"],
  4: ["stand", "cord", "body", "tape"],
  5: ["stand", "cord", "body"],
};

export function OopSpringElasticity({ variant = "model", media }: { variant?: OopVariant; media?: ReactNode } = {}) {
  const model = variant === "model";
  const photo = variant === "instruments" ? "фото установки" : "знімок екрана";
  const level = useOopLevel();
  const lv: 3 | 4 | 5 = level === 5 ? 5 : level === 4 ? 4 : 3;
  const trials = lv === 5 ? [1, 2] : [1, 2, 3];
  const ids = (p: string) => trials.map((n) => `${p}${n}`);
  const two = <T,>(a: T[]) => (lv === 3 ? a : a.slice(0, 2));

  return (
    <LabForm sheetName={model ? "Пружні властивості шнура (модель, ООП)" : oopSheet("Пружні властивості", variant)} oopGrading={OOP_GRADING_SPRING}>
      <StudentBlock />

      <Section title="Що ми робимо">
        <p>Ми вішаємо тягарці на гумовий шнур. Шнур стає довшим. Ми знімаємо тягарці й дивимось, чи він повернувся.</p>
        <Figure src={scheme} alt="Гумовий шнур із тягарцем на штативі" className="mx-auto w-full max-w-[14rem]" />
        {lv < 5 ? (
          <ol className="list-decimal space-y-1 pl-6">
            <li>{model ? "Оберіть «Без тягарців». Прочитайте l₀." : "Без тягарців поміряйте довжину l₀."}</li>
            <li>{model ? "Оберіть тягарці. Зачекайте. Прочитайте l." : "Повісьте тягарці. Зачекайте. Поміряйте довжину l."}</li>
            <li>{model ? "Знову оберіть «Без тягарців». Подивіться на вузлик." : "Зніміть тягарці. Подивіться, чи повернулася довжина."}</li>
          </ol>
        ) : (
          <OrderSteps id="oop_steps" steps={["Прочитати l₀", "Повісити тягарець", "Прочитати l", "Зняти тягарець"]} />
        )}
      </Section>

      <Section title="Експеримент">
        <Need ids={["l0", ...ids("l"), "oop_return"]} text="Впишіть довжини та дайте відповідь про вузлик." />
        {model ? <CordBench simple /> : <OopMedia variant={variant} media={media} />}
        <p>Без тягарців: l₀ = <Cell id="l0" /> см</p>
        <LabTable>
          <thead>
            <tr>{["Тягарців", "F, Н", "l, см"].map((h, i) => <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>)}</tr>
          </thead>
          <tbody>
            {trials.map((n) => (
              <tr key={n}><Td>{n}</Td><Td>{n}</Td><Td><Cell id={`l${n}`} /></Td></tr>
            ))}
          </tbody>
        </LabTable>
        <Choice id="oop_return" question="Чи повернувся вузлик на місце?" options={["так", "ні"]} />
      </Section>

      <Section title="Обчислення">
        <Need ids={[...ids("x"), ...ids("xm"), ...ids("k"), "oop_cmp"]} text="Виконайте всі кроки обчислень." />
        {lv < 5 && (
          <p className="rounded-xl bg-muted/60 px-3 py-2 text-base">
            <strong>Приклад.</strong> F = 1 Н, l₀ = 10 см, l = 15 см. x = 5 см = 0,05 м. k = 1 : 0,05 = 20 Н/м.
          </p>
        )}
        {lv === 5 && <p>Крок 3 зробіть разом із дорослим. Щоб перевести см у м, поділіть на 100.</p>}
        {trials.map((n) => (
          <div key={n} className="space-y-1">
            <p><strong>Дослід {n}</strong> (F = {n} Н)</p>
            <p>Крок 1. x = l − l₀ = <Cell id={`x${n}`} /> см</p>
            <p>Крок 2. x = <Cell id={`x${n}`} /> : 100 = <Cell id={`xm${n}`} /> м</p>
            <p>Крок 3. k = F : x = <Cell id={`k${n}`} /> Н/м</p>
          </div>
        ))}
        <Choice id="oop_cmp" question="Крок 4. Числа k…" options={["майже однакові", "дуже різні"]} />
      </Section>

      <Section title="Схема установки">
        <p>Складіть схему з блоків.{lv >= 4 && " Світлі блоки — це зразок."} Можна додати {photo}.</p>
        <Need ids={["oop_scheme"]} or="figure img" text="Складіть схему або додайте знімок екрана." />
        <BlockBuilder
          id="oop_scheme"
          label="Схема установки з блоків"
          photoLabel={variant === "instruments" ? "Фото установки" : "Знімок екрана"}
          blocks={BLOCKS_BY_LEVEL[lv]}
          blockNames={{ stand: "Штатив", cord: "Гумовий шнур", body: "Тягарець", tape: "Лінійка", arrow: "Довжина" }}
          labels={two(["штатив", "гумовий шнур", "тягарець", "лінійка"])}
          ghost={lv >= 4 ? GHOST.filter((g) => BLOCKS_BY_LEVEL[lv].includes(g.t)) : undefined}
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
        <Need ids={lv === 5 ? ["oop_c2", "oop_c3"] : ["oop_c1", "oop_c2", "oop_c3", "oop_c_k"]} text="Заповніть висновок." />
        {lv < 5 ? (
          <>
            <WordBank id="oop_c1" text="Я досліджував(ла) [___] властивості гумового шнура." words={two(["пружні", "теплові", "магнітні"])} />
            <WordBank id="oop_c2" text="Чим більша сила, тим [___] видовження." words={["більше", "менше"]} />
            <WordBank id="oop_c3" text="Після зняття тягарців шнур [___] свою довжину." words={["відновив", "не відновив"]} />
            <p>Жорсткість шнура k = <Cell id="oop_c_k" /> Н/м.</p>
            {lv === 3 && (<><p>Своїми словами (за бажанням):</p><Answer id="oop_c_free" rows={3} /></>)}
          </>
        ) : (
          <>
            <Choice id="oop_c2" question="Чим важчий тягарець, тим шнур…" options={["довший", "коротший"]} />
            <Choice id="oop_c3" question="Коли тягарець зняли, шнур…" options={["повернувся", "не повернувся"]} />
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
