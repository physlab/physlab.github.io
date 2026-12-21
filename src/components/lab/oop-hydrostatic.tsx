import type { ReactNode } from "react";
import {
  LabForm,
  Need,
  StudentBlock,
  Cell,
  Answer,
  LabTable,
  HeaderCell,
  Td,
} from "./lab-form";
import { Figure, Section } from "./lab-shell";
import { Hint } from "./hint";
import { Choice, OrderSteps, WordBank } from "./oop";
import { OopTest, type TestQuestion } from "./oop-test";
import { BlockBuilder, type GhostItem } from "./block-builder";
import { HydroBench } from "./hydro-bench";
import { OopMedia, oopSheet, type OopVariant } from "./oop-kit";
import { useOopLevel } from "./oop-context";
import airScheme from "@/assets/hydrostatic-weighing-air-scheme.png";

/* ================================================================== */
/*  Лабораторна робота № 9 (7 клас) «Гідростатичне зважування тіла» —  */
/*  адаптований варіант для ООП (рівні підтримки 3, 4, 5).             */
/*                                                                    */
/*  Підключається в роботі hydrostatic-weighing-model.tsx:              */
/*      const oop = useOopLevel();                                     */
/*      if (oop) return <OopHydrostatic />;                            */
/*                                                                    */
/*  Спрощення: одне тіло з «круглими» числами, готові кроки обчислень  */
/*  замість однієї довгої формули, лупа й лінія зчитування в моделі,    */
/*  швидке заспокоєння пружини, тест, схема з блоків, висновок із       */
/*  банком слів. Section-и — прямі нащадки <LabForm> (кроки на рівнях  */
/*  4–5).                                                              */
/* ================================================================== */

function Sub({ children }: { children: ReactNode }) {
  return <sub>{children}</sub>;
}

const TESTS: Record<3 | 4 | 5, TestQuestion[]> = {
  3: [
    {
      q: "Яка сила виштовхує тіло з води?",
      options: ["сила Архімеда", "сила тяжіння", "вага води", "сила тертя"],
      correct: 0,
      hint: "Цю силу відкрив давньогрецький вчений Архімед.",
      explain: "Так, це сила Архімеда: вона напрямлена вгору.",
    },
    {
      q: "Де пружина з тілом довша?",
      options: [
        "у воді",
        "у повітрі",
        "однаково довга",
        "у воді пружина стискається",
      ],
      correct: 1,
      hint: "У воді вода «підтримує» тіло, і пружині легше.",
      explain: "У воді пружина розтягується менше, бо діє сила Архімеда.",
    },
    {
      q: "Як знайти об’єм тіла за циліндром?",
      options: ["V₀ − V", "V · V₀", "V − V₀", "V + V₀"],
      correct: 2,
      hint: "Від об’єму води з тілом відніміть об’єм води без тіла.",
      explain: "Об’єм тіла дорівнює збільшенню об’єму води: V − V₀.",
    },
    {
      q: "Як знайти видовження пружини x₁ у повітрі?",
      options: ["l₁ + l₀", "l₁ − l₀", "l₀ − l₁", "l₁ · l₀"],
      correct: 1,
      hint: "Видовження — це на скільки пружина стала довшою.",
      explain: "x₁ = l₁ − l₀: нова довжина мінус початкова.",
    },
    {
      q: "Vт = 20 см³, x₁ = 6 см, x₂ = 3 см. Яка маса тіла? (густина води 1 г/см³)",
      options: ["40 г", "120 г", "360 г", "3 г"],
      correct: 0,
      hint: "m = Vт · x₁ : (x₁ − x₂). Спочатку 20 · 6, потім ділимо на 6 − 3.",
      explain: "m = 20 · 6 : 3 = 40 г.",
    },
  ],
  4: [
    {
      q: "Яка сила виштовхує тіло з води?",
      options: ["сила Архімеда", "сила тяжіння", "сила тертя"],
      correct: 0,
      hint: "Її відкрив Архімед.",
      explain: "Так, це сила Архімеда.",
    },
    {
      q: "Де пружина з тілом довша?",
      options: ["у воді", "у повітрі", "однаково"],
      correct: 1,
      hint: "У воді тіло ніби легше.",
      explain: "У воді пружина розтягується менше.",
    },
    {
      q: "Як знайти об’єм тіла за циліндром?",
      options: ["V − V₀", "V + V₀", "V · V₀"],
      correct: 0,
      hint: "Від більшого об’єму відніміть менший.",
      explain: "Об’єм тіла дорівнює V − V₀.",
    },
    {
      q: "Vт = 10 см³, x₁ = 4 см, x₂ = 2 см. Яка маса тіла?",
      options: ["20 г", "40 г", "80 г"],
      correct: 0,
      hint: "m = Vт · x₁ : (x₁ − x₂) = 10 · 4 : 2.",
      explain: "m = 10 · 4 : 2 = 20 г.",
    },
  ],
  5: [
    {
      q: "Що виштовхує тіло з води?",
      options: [
        { text: "сила Архімеда", emoji: "⬆️" },
        { text: "сила тяжіння", emoji: "⬇️" },
      ],
      correct: 0,
      hint: "Вона напрямлена вгору.",
      explain: "Це сила Архімеда.",
    },
    {
      q: "Де пружина довша?",
      options: [
        { text: "у повітрі", emoji: "💨" },
        { text: "у воді", emoji: "💧" },
      ],
      correct: 0,
      hint: "У воді тілу легше.",
      explain: "У повітрі пружина довша.",
    },
    {
      q: "Чим міряють об’єм води?",
      options: [
        { text: "циліндр", emoji: "🧪" },
        { text: "лінійка", emoji: "📏" },
        { text: "терези", emoji: "⚖️" },
      ],
      correct: 0,
      hint: "На ньому є шкала зі «см³».",
      explain: "Об’єм води міряють вимірювальним циліндром.",
    },
  ],
};

/* ---------------- схема з блоків ---------------- */

type Cfg = {
  blocks: string[];
  labels: string[];
  ghost: boolean;
  pencil: boolean;
  customText: boolean;
};

const CFG: Record<3 | 4 | 5, Cfg> = {
  3: {
    blocks: ["stand", "spring", "body", "beaker", "tape", "arrow"],
    labels: ["штатив", "пружина", "тіло", "вода", "лінійка", "l₁", "l₂"],
    ghost: false,
    pencil: true,
    customText: true,
  },
  4: {
    blocks: ["stand", "spring", "body", "beaker"],
    labels: ["штатив", "пружина", "тіло", "вода"],
    ghost: true,
    pencil: false,
    customText: false,
  },
  5: {
    blocks: ["spring", "body", "beaker"],
    labels: ["пружина", "тіло", "вода"],
    ghost: true,
    pencil: false,
    customText: false,
  },
};

const BLOCK_NAMES: Record<string, string> = {
  stand: "Штатив",
  spring: "Пружина",
  body: "Тіло на нитці",
  beaker: "Циліндр з водою",
  tape: "Лінійка",
  arrow: "Довжина",
};

/** Зразок: тіло на пружині над циліндром з водою */
const GHOST: GhostItem[] = [
  { t: "stand", x: 130, y: 215, r: 0, s: 1 },
  { t: "spring", x: 152, y: 218, r: 0, s: 1 },
  { t: "body", x: 152, y: 290, r: 0, s: 1 },
  { t: "beaker", x: 300, y: 238, r: 0, s: 1 },
];

export function OopHydrostatic({ variant = "model", media }: { variant?: OopVariant; media?: ReactNode } = {}) {
  const model = variant === "model";
  const level = useOopLevel();
  const lv: 3 | 4 | 5 = level === 5 ? 5 : level === 4 ? 4 : 3;
  const cfg = CFG[lv];

  return (
    <LabForm sheetName={model ? "Гідростатичне зважування (модель, ООП)" : oopSheet("Гідростатичне зважування", variant)}>
      <StudentBlock />

      {/* 1. Що ми робимо */}
      <Section title="Що ми робимо">
        <p>
          Ми знаходимо <strong>масу тіла</strong> за допомогою{" "}
          <strong>пружини</strong> і <strong>води</strong>. У воді пружина
          розтягується менше, бо вода виштовхує тіло вгору. Це{" "}
          <strong>сила Архімеда</strong>.
        </p>
        <Figure
          src={airScheme}
          alt="Тіло підвішене на пружині в повітрі: діють сила пружності й сила тяжіння"
          className="mx-auto w-full max-w-[14rem]"
        />
        {lv < 5 ? (
          <ol className="list-decimal space-y-1 pl-6">
            <li>
              {model ? "Оберіть «1. Без тіла». " : "Без тіла: "}Прочитайте довжину пружини l<Sub>0</Sub> і
              об’єм води V<Sub>0</Sub>.
            </li>
            <li>
              {model ? "Оберіть «2. Тіло в повітрі». " : "Підвісьте тіло до пружини. "}Зачекайте. Прочитайте l<Sub>1</Sub>.
            </li>
            <li>
              {model ? "Оберіть «3. Тіло у воді». " : "Повністю занурте тіло у воду. "}Зачекайте. Прочитайте l<Sub>2</Sub> і
              об’єм V.
            </li>
          </ol>
        ) : (
          <>
            <p>Розставте кроки досліду в правильному порядку:</p>
            <OrderSteps
              id="oop_steps"
              steps={[
                "Без тіла: прочитати l₀ і V₀",
                "Тіло в повітрі: прочитати l₁",
                "Тіло у воді: прочитати l₂ і V",
                "Обчислити масу тіла",
              ]}
            />
          </>
        )}
      </Section>

      {/* 2. Експеримент: модель + таблиця */}
      <Section title="Експеримент">
        <Need
          ids={["l0", "l1", "l2", "V0", "V"]}
          text="Впишіть у таблицю довжини пружини l₀, l₁, l₂ та об’єми V₀ і V."
        />
        {model ? <HydroBench simple /> : <OopMedia variant={variant} media={media} />}
        <p>
          <strong>Запишіть результати в таблицю.</strong> Довжини — у
          сантиметрах, об’єми — у см³. Зчитуйте, коли пружина заспокоїлась.
        </p>
        <LabTable>
          <thead>
            <tr>
              <HeaderCell id="h1" text="V0, см³">
                V<Sub>0</Sub>, см³
              </HeaderCell>
              <HeaderCell id="h2" text="V, см³">
                V, см³
              </HeaderCell>
              <HeaderCell id="h3" text="l0, см">
                l<Sub>0</Sub>, см
              </HeaderCell>
              <HeaderCell id="h4" text="l1, см">
                l<Sub>1</Sub>, см
              </HeaderCell>
              <HeaderCell id="h5" text="l2, см">
                l<Sub>2</Sub>, см
              </HeaderCell>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Td>
                <Cell id="V0" />
              </Td>
              <Td>
                <Cell id="V" />
              </Td>
              <Td>
                <Cell id="l0" />
              </Td>
              <Td>
                <Cell id="l1" />
              </Td>
              <Td>
                <Cell id="l2" />
              </Td>
            </tr>
          </tbody>
        </LabTable>
        {model && <Hint title="Як зчитати значення">
          <p>
            Довжина пружини — це число на лінійці напроти червоної лінії, яка
            йде від кінця пружини. Те саме число видно в лупі.
          </p>
          <p>
            Об’єм води — число на шкалі циліндра напроти рівня води (червона
            лінія).
          </p>
        </Hint>}
      </Section>

      {/* 3. Обчислення — крок за кроком */}
      <Section title="Обчислення">
        <Need
          ids={
            lv === 3
              ? ["oh_Vt", "oh_x1", "oh_x2", "oh_dx", "oh_m"]
              : lv === 4
                ? ["oh_Vt", "oh_x1", "oh_x2", "oh_m"]
                : ["oh_Vt", "oh_x1", "oh_dx", "oh_m"]
          }
          text="Виконайте обчислення по кроках і впишіть масу тіла."
        />
        {lv < 5 && (
          <p className="rounded-xl bg-muted/60 px-3 py-2 text-base">
            <strong>Приклад.</strong> V<Sub>0</Sub> = 40, V = 60, l<Sub>0</Sub>{" "}
            = 10, l<Sub>1</Sub> = 16, l<Sub>2</Sub> = 13. Тоді V<Sub>т</Sub> =
            20, x<Sub>1</Sub> = 6, x<Sub>2</Sub> = 3, і m = 20 · 6 : 3 = 40 г.
          </p>
        )}
        {lv === 5 && <p>Рахуйте разом із дорослим. Можна з калькулятором.</p>}
        <p>
          Крок 1. Об’єм тіла: V<Sub>т</Sub> = V − V<Sub>0</Sub> ={" "}
          <Cell id="oh_Vt" /> см³
        </p>
        <p>
          Крок 2. Видовження в повітрі: x<Sub>1</Sub> = l<Sub>1</Sub> − l
          <Sub>0</Sub> = <Cell id="oh_x1" /> см
        </p>
        {lv !== 5 && (
          <p>
            Крок 3. Видовження у воді: x<Sub>2</Sub> = l<Sub>2</Sub> − l
            <Sub>0</Sub> = <Cell id="oh_x2" /> см
          </p>
        )}
        {lv === 3 && (
          <p>
            Крок 4. Різниця: x<Sub>1</Sub> − x<Sub>2</Sub> = <Cell id="oh_dx" />{" "}
            см
          </p>
        )}
        {lv === 5 && (
          <p>
            Крок 3. Різниця: x<Sub>1</Sub> − x<Sub>2</Sub> = l<Sub>1</Sub> − l
            <Sub>2</Sub> = <Cell id="oh_dx" /> см
          </p>
        )}
        <p>
          Крок {lv === 3 ? 5 : lv === 4 ? 4 : 4}. Маса тіла: m = V<Sub>т</Sub> ·
          x<Sub>1</Sub> : (x<Sub>1</Sub> − x<Sub>2</Sub>) = <Cell id="oh_m" /> г
        </p>
        <Hint title="Як рахувати масу">
          <p>
            Спочатку перемножте V<Sub>т</Sub> і x<Sub>1</Sub>. Потім поділіть на
            різницю x<Sub>1</Sub> − x<Sub>2</Sub>. Густину води беремо 1 г/см³,
            тому маса вийде в грамах.
          </p>
          <p>
            Перевірте себе: у воді пружина коротша, тому x<Sub>2</Sub> менше за x
            <Sub>1</Sub>, і різниця додатна.
          </p>
        </Hint>
      </Section>

      {/* 4. Схема з блоків або знімок екрана */}
      <Section title="Схема установки">
        <p>
          Складіть схему установки з блоків: штатив, пружина, тіло, циліндр з
          водою.{lv >= 4 && " Світлі блоки на полотні — це зразок."} Замість
          схеми можна додати {variant === "instruments" ? "фото установки" : model ? "знімок екрана моделі" : "знімок екрана"}.
        </p>
        <Need
          ids={["oop_scheme"]}
          or="figure img"
          text="Складіть схему з блоків або додайте фото чи знімок екрана."
        />
        <BlockBuilder
          id="oop_scheme"
          label="Схема установки з блоків"
          photoLabel={variant === "instruments" ? "Фото установки" : "Знімок екрана"}
          blocks={cfg.blocks}
          blockNames={BLOCK_NAMES}
          labels={cfg.labels}
          ghost={cfg.ghost ? GHOST.filter((g) => cfg.blocks.includes(g.t)) : undefined}
          ghostDefault={cfg.ghost}
          pencil={cfg.pencil}
          customText={cfg.customText}
        />
      </Section>

      {/* 5. Тест */}
      <Section title="Тест: перевір себе">
        <p>
          Оберіть правильну відповідь і натисніть «Перевірити тест». Можна
          виправляти відповіді й перевіряти ще раз.
        </p>
        <Need
          ids={["oop_test_result"]}
          text="Дайте відповіді на тест і натисніть «Перевірити тест»."
        />
        <OopTest id="oop_test" questions={TESTS[lv]} />
      </Section>

      {/* 6. Висновок */}
      <Section title="Висновок">
        <Need
          ids={["oop_c1", "oop_c2", "oop_c_m", "oop_c3"]}
          text="Заповніть висновок: оберіть слова й впишіть свою масу."
        />
        {lv === 3 && (
          <>
            <WordBank
              id="oop_c1"
              text="Я визначав(ла) [___] тіла."
              words={["масу", "швидкість", "густину води"]}
            />
            <WordBank
              id="oop_c2"
              text="Я користувався(лась) методом [___] зважування."
              words={["гідростатичного", "електронного"]}
            />
            <p>
              Я отримав(ла): m = <Cell id="oop_c_m" /> г.
            </p>
            <WordBank
              id="oop_c3"
              text="На точність вплинуло [___]."
              words={[
                "неточне зчитування шкали",
                "коливання пружини",
                "колір тіла",
              ]}
            />
            <p>Своїми словами (за бажанням):</p>
            <Answer id="oop_c_free" rows={3} />
          </>
        )}
        {lv === 4 && (
          <>
            <WordBank
              id="oop_c1"
              text="Я визначав(ла) [___] тіла."
              words={["масу", "швидкість"]}
            />
            <WordBank
              id="oop_c2"
              text="Я користувався(лась) методом [___] зважування."
              words={["гідростатичного", "електронного"]}
            />
            <p>
              Я отримав(ла): m = <Cell id="oop_c_m" /> г.
            </p>
            <WordBank
              id="oop_c3"
              text="На точність вплинуло [___]."
              words={["неточне зчитування шкали", "колір тіла"]}
            />
          </>
        )}
        {lv === 5 && (
          <>
            <Choice
              id="oop_c1"
              question="Я визначав(ла):"
              options={["масу тіла", "швидкість тіла"]}
            />
            <Choice
              id="oop_c2"
              question="Я користувався(лась):"
              options={["пружиною й водою", "секундоміром"]}
            />
            <p>
              Моя маса: m = <Cell id="oop_c_m" /> г.
            </p>
            <Choice
              id="oop_c3"
              question="Що могло зробити результат неточним?"
              options={["неточне зчитування шкали", "колір тіла"]}
            />
          </>
        )}
      </Section>

      {/* 7. Самооцінка — у бал не входить */}
      <Section title="Моя самооцінка">
        <p className="text-sm text-muted-foreground">
          Ці відповіді не впливають на оцінку. Вони допомагають учителю.
        </p>
        <Choice
          id="oop_self1"
          question="⭐ Що в мене вийшло найкраще?"
          options={
            lv === 5
              ? ["вимірювання", "схема", "тест"]
              : ["вимірювання", "обчислення", "схема", "тест"]
          }
        />
        <Choice
          id="oop_self2"
          question="☆ З чим мені потрібна допомога?"
          options={
            lv === 5
              ? ["рахувати", "писати", "нічого"]
              : ["вимірювання", "обчислення", "писати текст", "нічого"]
          }
        />
      </Section>
    </LabForm>
  );
}
