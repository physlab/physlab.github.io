import type { ReactNode } from "react";
import {
  LabForm,
  Need,
  StudentBlock,
  Cell,
  Answer,
  HeaderCell,
  LabTable,
  Td,
} from "./lab-form";
import { Figure, Section, Simulation } from "./lab-shell";
import { Hint } from "./hint";
import { Choice, OrderSteps, WordBank } from "./oop";
import { OopTest, type TestQuestion } from "./oop-test";
import { BlockBuilder, type GhostItem } from "./block-builder";
import { useOopLevel } from "./oop-context";
import setupScheme from "@/assets/average-speed-setup-scheme.png";

/* ================================================================== */
/*  Лабораторна робота № 1 (7 клас) — адаптований варіант для ООП      */
/*                                                                    */
/*  Один компонент обслуговує всі три варіанти роботи (з приладами,    */
/*  за відео, симуляція) і три рівні підтримки (3, 4, 5).              */
/*  Підключається в самій роботі одним рядком:                         */
/*      const oop = useOopLevel();                                     */
/*      if (oop) return <OopAverageSpeed variant="instruments" />;     */
/*                                                                    */
/*  УВАГА: Section-и мають бути прямими нащадками <LabForm> —          */
/*  на рівнях 4–5 кожен із них стає окремим кроком.                   */
/* ================================================================== */

export type AverageSpeedVariant = "instruments" | "video" | "simulation";

/* ---------------- тести за рівнями ---------------- */

const TESTS: Record<3 | 4 | 5, TestQuestion[]> = {
  // Рівень 3: 5 питань, 4 варіанти; є обчислення й одиниці
  3: [
    {
      q: "Який рух називають нерівномірним?",
      options: [
        "тіло за однакові проміжки часу проходить однакові шляхи",
        "тіло за однакові проміжки часу проходить різні шляхи",
        "тіло весь час стоїть на місці",
        "тіло рухається лише по колу",
      ],
      correct: 1,
      hint: "Згадайте, як кулька рухається жолобом: швидше чи повільніше з часом?",
      explain: "Кулька на жолобі набирає швидкість — рух нерівномірний.",
    },
    {
      q: "Як знайти середню швидкість руху?",
      options: ["v = l · t", "v = t : l", "v = l : t", "v = l + t"],
      correct: 2,
      hint: "Швидкість показує, який шлях тіло проходить за одиницю часу.",
      explain: "Середня швидкість — це весь шлях, поділений на весь час.",
    },
    {
      q: "Шлях дорівнює 80 см. Як записати його в метрах?",
      options: ["8 м", "0,08 м", "800 м", "0,8 м"],
      correct: 3,
      hint: "У 1 метрі 100 сантиметрів: треба поділити на 100.",
      explain: "80 см : 100 = 0,8 м.",
    },
    {
      q: "Кулька скотилася жолобом завдовжки 1,2 м за 3 с. Яка середня швидкість?",
      options: ["0,4 м/с", "3,6 м/с", "2,5 м/с", "4 м/с"],
      correct: 0,
      hint: "Шлях поділіть на час: 1,2 : 3.",
      explain: "1,2 м : 3 с = 0,4 м/с.",
    },
    {
      q: "Що найбільше впливає на точність вимірювання часу секундоміром?",
      options: [
        "колір кульки",
        "запізнення в момент увімкнення й вимкнення секундоміра",
        "те, що шлях вимірюють у метрах",
        "те, що дослід повторили двічі",
      ],
      correct: 1,
      hint: "Подумайте про людину, яка тримає секундомір у руці.",
      explain:
        "Людина вмикає й вимикає секундомір із запізненням — це дає похибку.",
    },
  ],
  // Рівень 4: 4 питання, 3 варіанти, круглі числа
  4: [
    {
      q: "Який рух називають нерівномірним?",
      options: [
        "тіло за однакові проміжки часу проходить різні шляхи",
        "тіло за однакові проміжки часу проходить однакові шляхи",
        "тіло стоїть на місці",
      ],
      correct: 0,
      hint: "Кулька на жолобі котиться все швидше. Який це рух?",
      explain: "Так, швидкість кульки змінюється.",
    },
    {
      q: "Як знайти середню швидкість?",
      options: ["v = l : t", "v = l · t", "v = t : l"],
      correct: 0,
      hint: "Шлях ділимо на час.",
      explain: "v = l : t, де l — шлях, t — час.",
    },
    {
      q: "Кулька пройшла 0,6 м за 2 с. Яка середня швидкість?",
      options: ["1,2 м/с", "0,3 м/с", "3 м/с"],
      correct: 1,
      hint: "Поділіть 0,6 на 2.",
      explain: "0,6 : 2 = 0,3 м/с.",
    },
    {
      q: "Яким приладом вимірюють час руху кульки?",
      options: ["вимірювальною стрічкою", "терезами", "секундоміром"],
      correct: 2,
      hint: "Цей прилад вмикають, коли кулька починає рух.",
      explain: "Час вимірюють секундоміром.",
    },
  ],
  // Рівень 5: 3 питання, 2–3 варіанти, малюнки-емодзі
  5: [
    {
      q: "Яким приладом вимірюють час?",
      options: [
        { text: "секундомір", emoji: "⏱️" },
        { text: "вимірювальна стрічка", emoji: "📏" },
        { text: "терези", emoji: "⚖️" },
      ],
      correct: 0,
      hint: "Подивіться на малюнки: чим рахують секунди?",
      explain: "Час вимірюють секундоміром.",
    },
    {
      q: "Що вимірюють стрічкою?",
      options: [
        { text: "шлях l", emoji: "↔️" },
        { text: "час t", emoji: "⏳" },
      ],
      correct: 0,
      hint: "Стрічка має сантиметри та метри.",
      explain: "Стрічкою вимірюють довжину шляху.",
    },
    {
      q: "Як знайти середню швидкість?",
      options: [
        { text: "шлях : час", emoji: "➗" },
        { text: "шлях · час", emoji: "✖️" },
      ],
      correct: 0,
      hint: "Швидкість — скільки метрів за одну секунду.",
      explain: "v = l : t.",
    },
  ],
};

/* ---------------- зразок схеми (підказка на полотні) ---------------- */

const GHOST: GhostItem[] = [
  { t: "table", x: 300, y: 285, r: 0, s: 1 },
  { t: "stand", x: 130, y: 215, r: 0, s: 1 },
  { t: "ramp", x: 270, y: 195, r: 12, s: 1 },
  { t: "ball", x: 175, y: 160, r: 0, s: 1 },
  { t: "cylinder", x: 395, y: 232, r: 0, s: 1 },
];

/* ---------------- налаштування за рівнями ---------------- */

type Cfg = {
  /** Блоки в наборі конструктора */
  blocks: string[];
  labels: string[];
  ghost: boolean;
  pencil: boolean;
  customText: boolean;
};

const CFG: Record<3 | 4 | 5, Cfg> = {
  3: {
    blocks: [
      "table",
      "stand",
      "ramp",
      "ball",
      "cylinder",
      "stopwatch",
      "tape",
      "mark",
      "arrow",
    ],
    labels: [
      "жолоб",
      "кулька",
      "штатив",
      "циліндр",
      "шлях l",
      "початок",
      "кінець",
    ],
    ghost: false,
    pencil: true,
    customText: true,
  },
  4: {
    blocks: ["table", "stand", "ramp", "ball", "cylinder", "arrow"],
    labels: ["жолоб", "кулька", "циліндр", "шлях l"],
    ghost: true,
    pencil: false,
    customText: false,
  },
  5: {
    blocks: ["ramp", "ball", "cylinder", "arrow"],
    labels: ["шлях l"],
    ghost: true,
    pencil: false,
    customText: false,
  },
};

/* ---------------- тексти варіантів ---------------- */

const EXPERIMENT_VIDEO = "https://www.youtube.com/embed/yZGDF5CEYR8";
const VIDEO_VARIANT_VIDEO = "https://www.youtube.com/embed/9VOG92DTD58";
const SIMULATION_URL =
  "https://phet.colorado.edu/sims/cheerpj/motion-series/latest/motion-series.html?simulation=ramp-forces-and-motion&locale=uk";

function sheetName(v: AverageSpeedVariant): string {
  return v === "instruments"
    ? "Середня швидкість (ООП)"
    : v === "video"
      ? "Середня швидкість (відео, ООП)"
      : "Середня швидкість (симуляція, ООП)";
}

function Sub({ children }: { children: ReactNode }) {
  return <sub>{children}</sub>;
}

export function OopAverageSpeed({ variant }: { variant: AverageSpeedVariant }) {
  const level = useOopLevel();
  const lv: 3 | 4 | 5 = level === 5 ? 5 : level === 4 ? 4 : 3;
  const cfg = CFG[lv];
  const body =
    variant === "instruments"
      ? "кульки"
      : variant === "video"
        ? "кульки"
        : "предмета";

  return (
    <LabForm sheetName={sheetName(variant)}>
      <StudentBlock />

      {/* 1. Підготовка — коротко, речення прості */}
      <Section title="Що ми робимо">
        <p>
          {variant === "instruments" && "Кулька скочується жолобом. "}
          {variant === "video" &&
            "Ви дивитесь відео, де кулька скочується жолобом. "}
          {variant === "simulation" &&
            "У симуляції предмет з’їжджає похилою площиною. "}
          Ми вимірюємо <strong>шлях l</strong> і <strong>час t</strong>. Потім
          знаходимо <strong>середню швидкість</strong>.
        </p>

        {variant === "instruments" && (
          <>
            <Figure
              src={setupScheme}
              alt="Схема установки: жолоб під кутом на штативі, кулька, вимірювальна стрічка, металевий циліндр і секундомір"
              className="mx-auto w-full max-w-md"
            />
            {lv < 5 ? (
              <ol className="list-decimal space-y-1 pl-6">
                <li>Закріпіть жолоб на штативі під невеликим кутом.</li>
                <li>Зробіть позначку крейдою вгорі жолоба.</li>
                <li>Покладіть циліндр унизу жолоба.</li>
                <li>Виміряйте шлях l від позначки до циліндра.</li>
              </ol>
            ) : (
              <>
                <p>Розставте кроки досліду в правильному порядку:</p>
                <OrderSteps
                  id="oop_steps"
                  steps={[
                    "Закріпити жолоб на штативі",
                    "Покласти циліндр унизу жолоба",
                    "Виміряти шлях l стрічкою",
                    "Відпустити кульку й увімкнути секундомір",
                    "Записати час t",
                  ]}
                />
              </>
            )}
          </>
        )}

        {variant === "video" && (
          <p>
            Дивіться відео стільки разів, скільки потрібно. Можна ставити на
            паузу.
          </p>
        )}

        {variant === "simulation" && (
          <ol className="list-decimal space-y-1 pl-6">
            <li>
              Відкрийте симуляцію (вкладка <strong>Introduction</strong>).
            </li>
            <li>Оберіть предмет — він буде «кулькою».</li>
            <li>Поставте малий кут нахилу.</li>
            <li>Не змінюйте кут і предмет під час усіх дослідів.</li>
          </ol>
        )}
      </Section>

      {/* 2. Експеримент: 2 досліди замість 3 */}
      <Section title="Експеримент">
        {variant === "instruments" && (
          <>
            <ol className="list-decimal space-y-1 pl-6">
              <li>Покладіть кульку напроти позначки.</li>
              <li>
                Відпустіть кульку, не штовхаючи її. Одночасно увімкніть
                секундомір.
              </li>
              <li>
                Зупиніть секундомір, коли кулька вдарить циліндр. Це час t
                <Sub>1</Sub>.
              </li>
              <li>
                Повторіть дослід ще раз. Це час t<Sub>2</Sub>.
              </li>
            </ol>
            {lv === 3 && (
              <>
                <p>Відео з досліду (якщо немає приладів):</p>
                <Simulation
                  src={EXPERIMENT_VIDEO}
                  title="Проведення експерименту"
                />
              </>
            )}
          </>
        )}
        {variant === "video" && (
          <>
            <p>
              Запишіть із відео шлях l і час двох дослідів (t<Sub>1</Sub> і t
              <Sub>2</Sub>).
            </p>
            <Simulation src={VIDEO_VARIANT_VIDEO} title="Відеоексперимент" />
          </>
        )}
        {variant === "simulation" && (
          <>
            <ol className="list-decimal space-y-1 pl-6">
              <li>
                Поставте предмет угорі площини. Виміряйте шлях l за лінійкою.
              </li>
              <li>
                Відпустіть предмет і виміряйте час t<Sub>1</Sub> секундоміром на
                телефоні.
              </li>
              <li>
                Повторіть дослід. Це час t<Sub>2</Sub>.
              </li>
            </ol>
            <Simulation
              src={SIMULATION_URL}
              title="PhET: Ramp — Forces and Motion"
            />
          </>
        )}

        <Need
          ids={["l", "t1", "t2"]}
          text="Впишіть у таблицю шлях l і час двох дослідів."
        />
        <p>
          <strong>Запишіть результати в таблицю.</strong> Шлях — у метрах, час —
          у секундах.
        </p>
        <LabTable>
          <thead>
            <tr>
              <HeaderCell id="h1" text="Номер досліду">
                Дослід
              </HeaderCell>
              <HeaderCell id="h2" text="Шлях l, м">
                Шлях l, м
              </HeaderCell>
              <HeaderCell id="h3" text="Час руху t, с">
                Час t, с
              </HeaderCell>
              <HeaderCell id="h4" text="Середній час tсер, с">
                Середній час t<Sub>сер</Sub>, с
              </HeaderCell>
              <HeaderCell id="h5" text="Середня швидкість vсер, м/с">
                Швидкість v<Sub>сер</Sub>, м/с
              </HeaderCell>
            </tr>
          </thead>
          <tbody>
            {[1, 2].map((row) => (
              <tr key={row}>
                <Td>{row}</Td>
                {row === 1 && (
                  <Td rowSpan={2}>
                    <Cell id="l" />
                  </Td>
                )}
                <Td>
                  <Cell id={`t${row}`} />
                </Td>
                {row === 1 && (
                  <>
                    <Td rowSpan={2}>
                      <Cell id="t_ser" />
                    </Td>
                    <Td rowSpan={2}>
                      <Cell id="v_ser" />
                    </Td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </LabTable>
        <Hint title="Як записати шлях у метрах">
          <p>
            Якщо шлях у сантиметрах, поділіть його на 100. Наприклад: 45 см =
            0,45 м.
          </p>
        </Hint>
      </Section>

      {/* 3. Обчислення: крок за кроком, складність за рівнем */}
      <Section title="Обчислення">
        {lv === 3 && (
          <>
            <p>
              1. Середній час: t<Sub>сер</Sub> = (t<Sub>1</Sub> + t<Sub>2</Sub>)
              : 2
            </p>
            <p>
              t<Sub>сер</Sub> = <Cell id="f_t_ser" /> с
            </p>
            <p>
              2. Середня швидкість: v<Sub>сер</Sub> = l : t<Sub>сер</Sub>
            </p>
            <p>
              v<Sub>сер</Sub> = <Cell id="f_v_ser" /> м/с
            </p>
          </>
        )}
        {lv === 4 && (
          <>
            <p className="rounded-xl bg-surface px-4 py-3">
              <strong>Приклад.</strong> t<Sub>1</Sub> = 2 с, t<Sub>2</Sub> = 4
              с, l = 0,9 м.
              <br />t<Sub>сер</Sub> = (2 + 4) : 2 = 3 с. v<Sub>сер</Sub> = 0,9 :
              3 = 0,3 м/с.
            </p>
            <p>
              1. t<Sub>сер</Sub> = (t<Sub>1</Sub> + t<Sub>2</Sub>) : 2 ={" "}
              <Cell id="f_t_ser" /> с
            </p>
            <p>
              2. v<Sub>сер</Sub> = l : t<Sub>сер</Sub> = <Cell id="f_v_ser" />{" "}
              м/с
            </p>
          </>
        )}
        {lv === 5 && (
          <>
            <p>Рахуйте разом із дорослим. Можна з калькулятором.</p>
            <p>
              Крок 1. Додайте два значення часу: t<Sub>1</Sub> + t<Sub>2</Sub> ={" "}
              <Cell id="f_sum" /> с
            </p>
            <p>
              Крок 2. Поділіть на 2: t<Sub>сер</Sub> = <Cell id="f_t_ser" /> с
            </p>
            <p>
              Крок 3. Поділіть шлях на час: v<Sub>сер</Sub> = l : t
              <Sub>сер</Sub> = <Cell id="f_v_ser" /> м/с
            </p>
          </>
        )}
        <Need
          ids={lv === 5 ? ["f_sum", "f_t_ser", "f_v_ser"] : ["f_t_ser", "f_v_ser"]}
          text="Впишіть результат обчислень: середній час і середню швидкість."
        />
        <p>Перепишіть відповіді в таблицю.</p>
        <Hint title="Перевірте себе">
          <p>
            Кулька на жолобі рухається повільніше за людину, що йде пішки (≈ 1,5
            м/с). Якщо вийшли сотні м/с — перевірте одиниці.
          </p>
        </Hint>
      </Section>

      {/* 4. Схема з блоків (замість малюнка вручну) або фото */}
      <Section title="Схема установки">
        <p>
          {variant === "instruments" &&
            "Складіть схему вашої установки з блоків. "}
          {variant === "video" && "Складіть схему досліду з відео з блоків. "}
          {variant === "simulation" && "Складіть схему досліду з блоків. "}
          {lv >= 4 && "Світлі блоки на полотні — це зразок. "}
          Позначте шлях <strong>l</strong>. Замість схеми можна додати фото.
        </p>
        <Need
          ids={["oop_scheme"]}
          or="figure img"
          text="Складіть схему з блоків або додайте фото установки."
        />
        <BlockBuilder
          id="oop_scheme"
          label="Схема установки з блоків"
          photoLabel={
            variant === "instruments" ? "Фото вашої установки" : "Знімок екрана"
          }
          blocks={cfg.blocks}
          labels={cfg.labels}
          ghost={cfg.ghost ? GHOST : undefined}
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
          ids={["oop_c1", "oop_c2", "oop_c_v", "oop_c3"]}
          text="Заповніть висновок: оберіть слова й впишіть свою швидкість."
        />
        {lv === 3 && (
          <>
            <WordBank
              id="oop_c1"
              text={`Я вивчав(ла) [___] рух ${body}.`}
              words={["нерівномірний", "рівномірний"]}
            />
            <WordBank
              id="oop_c2"
              text="Я визначав(ла) [___] швидкість."
              words={["середню", "найбільшу", "найменшу"]}
            />
            <p>
              Я отримав(ла): v<Sub>сер</Sub> = <Cell id="oop_c_v" /> м/с.
            </p>
            <WordBank
              id="oop_c3"
              text="На точність вплинуло [___]."
              words={[
                "запізнення під час вмикання секундоміра",
                "колір кульки",
                "яскраве світло",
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
              text={`Я вивчав(ла) [___] рух ${body}.`}
              words={["нерівномірний", "рівномірний"]}
            />
            <WordBank
              id="oop_c2"
              text="Я визначав(ла) [___] швидкість."
              words={["середню", "найбільшу"]}
            />
            <p>
              Я отримав(ла): v<Sub>сер</Sub> = <Cell id="oop_c_v" /> м/с.
            </p>
            <WordBank
              id="oop_c3"
              text="На точність вплинуло [___]."
              words={["запізнення секундоміра", "колір кульки"]}
            />
          </>
        )}
        {lv === 5 && (
          <>
            <Choice
              id="oop_c1"
              question={`Я вивчав(ла):`}
              options={["нерівномірний рух", "рівномірний рух"]}
            />
            <Choice
              id="oop_c2"
              question="Я визначав(ла):"
              options={["середню швидкість", "масу кульки"]}
            />
            <p>
              Моя швидкість: v<Sub>сер</Sub> = <Cell id="oop_c_v" /> м/с.
            </p>
            <Choice
              id="oop_c3"
              question="Що могло зробити результат неточним?"
              options={["запізнення секундоміра", "колір кульки"]}
            />
          </>
        )}
      </Section>

      {/* 7. Самооцінка «Дві зірки й побажання» — у бал не входить */}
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
