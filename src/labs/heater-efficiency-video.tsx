import {
  LabForm,
  StudentBlock,
  Answer,
  Cell,
  HeaderCell,
  LabTable,
  Td,
  ImageCanvas,
} from "@/components/lab/lab-form";
import { Figure, Section, Simulation } from "@/components/lab/lab-shell";
import { Formula } from "@/components/formula";
import circuitScheme from "@/assets/heater-efficiency-scheme.png";
import { Hint } from "@/components/lab/hint";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopHeater } from "@/components/lab/oop-circuits";

const EXPERIMENT_VIDEO = "https://www.youtube.com/embed/OECRG56NfGs";

function Content() {
  const oop = useOopLevel();
  if (oop) return <OopHeater variant="video" media={<Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />} />;
  return (
    <LabForm sheetName="ККД електричного нагрівника (відео)">
      <StudentBlock />

      <Section title="Підготовка до експерименту">
        <p>
          1. Перш ніж виконувати роботу, переконайтеся, що ви знаєте вимоги
          безпеки під час роботи з електричними колами.
        </p>

        <p>2. Запишіть формули для визначення:</p>
        <p>1) кількості теплоти, що виділяється в нагрівнику внаслідок проходження струму:</p>
        <Formula math="Q_{повна} = U I \tau" />
        <p>2) кількості теплоти, що необхідна для нагрівання речовини:</p>
        <Formula math="Q_{кор} = c_{води}\, m\, (t - t_0)" />
        <p>3) ККД нагрівника:</p>
        <Formula math="\eta = \dfrac{Q_{кор}}{Q_{повна}} \cdot 100\%" />

        <p>3. Визначте ціну поділки шкал вимірювальних приладів.</p>
        <p>
          Ціна поділки мірного циліндра = <Cell id="cylinder_division" /> мл
        </p>
        <p>
          Ціна поділки термометра = <Cell id="thermometer_division" /> °С
        </p>
        <p>
          Ціна поділки амперметра = <Cell id="ammeter_division" /> А
        </p>
        <p>
          Ціна поділки вольтметра = <Cell id="voltmeter_division" /> В
        </p>

        <p>
          4. Згадайте, як потрібно приєднати амперметр і вольтметр, щоб
          виміряти силу струму в спіралі нагрівника та напругу, подану на
          спіраль.
        </p>
        <Answer id="v_meter_connection" rows={4} />

        <p>5. Запишіть у таблицю значення питомої теплоємності води (c<sub>води</sub>).</p>
        <p>
          c<sub>води</sub> = <Cell id="c_water_value" /> Дж/(кг·°С)
        </p>

        <p>
          6. У цьому варіанті роботи ви не проводите вимірювання самостійно,
          а переглядаєте відео з готовим дослідом. Уважно перегляньте відео
          нижче (за потреби ставте на паузу й переглядайте окремі моменти
          повторно), запишіть подані в ньому дані до таблиці та виконайте
          обчислення.
        </p>

        <Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />
      </Section>

      <Section title="Експеримент">
        <p>
          <em>
            Переглядаючи відео, заносьте результати вимірювань відразу до
            таблиці.
          </em>
        </p>

        <p>
          1. Запишіть об’єм води, яку наливають у калориметр, визначену масу
          m води та її початкову температуру t₀, показані у відео.
        </p>

        <p>2. У відео складають електричне коло за такою схемою:</p>

        <Figure
          src={circuitScheme}
          alt="Схема кола: джерело струму, ключ, амперметр і нагрівник з’єднані послідовно, вольтметр підключено паралельно до нагрівника"
          className="w-72 mx-auto"
        />

        <p>
          3. У відео спіраль нагрівника занурюють у калориметр, замикають
          коло та фіксують час. Запишіть силу струму I та напругу U, які
          показують прилади.
        </p>

        <p>
          4. Через τ = 10 хв (600 с) коло розмикають. Запишіть кінцеву
          температуру t води, яку показує термометр у відео.
        </p>

        <LabTable>
          <thead>
            <tr>
              <HeaderCell id="h1" text="Вода: cводи, Дж/(кг·°C)">
                Вода: c<sub>води</sub>, Дж/(кг·°С)
              </HeaderCell>
              <HeaderCell id="h2" text="Вода: m, кг">
                Вода: m, кг
              </HeaderCell>
              <HeaderCell id="h3" text="Вода: t0, °C">
                Вода: t<sub>0</sub>, °С
              </HeaderCell>
              <HeaderCell id="h4" text="Вода: t, °C">
                Вода: t, °С
              </HeaderCell>
              <HeaderCell id="h5" text="Вода: Qкор, Дж">
                Вода: Q<sub>кор</sub>, Дж
              </HeaderCell>
              <HeaderCell id="h6" text="Нагрівник: I, А">
                Нагрівник: I, А
              </HeaderCell>
              <HeaderCell id="h7" text="Нагрівник: U, В">
                Нагрівник: U, В
              </HeaderCell>
              <HeaderCell id="h8" text="Нагрівник: τ, с">
                Нагрівник: τ, с
              </HeaderCell>
              <HeaderCell id="h9" text="Нагрівник: Qповна, Дж">
                Нагрівник: Q<sub>повна</sub>, Дж
              </HeaderCell>
              <HeaderCell id="h10" text="ККД: η, %">
                ККД: η, %
              </HeaderCell>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Td>
                <Cell id="c_water" />
              </Td>
              <Td>
                <Cell id="m_water" />
              </Td>
              <Td>
                <Cell id="t0_value" />
              </Td>
              <Td>
                <Cell id="t_final" />
              </Td>
              <Td>
                <Cell id="Q_useful" />
              </Td>
              <Td>
                <Cell id="I_value" />
              </Td>
              <Td>
                <Cell id="U_value" />
              </Td>
              <Td>
                <Cell id="tau_value" />
              </Td>
              <Td>
                <Cell id="Q_full" />
              </Td>
              <Td>
                <Cell id="eta_value" />
              </Td>
            </tr>
          </tbody>
        </LabTable>
        <Hint title="Час і температура">
          <p>Час нагрівання τ записуйте в секундах (1 хв = 60 с). Воду перемішуйте, щоб температура була однаковою в усьому об'ємі.</p>
        </Hint>
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>1. Використавши результати вимірювань, обчисліть:</p>
        <p>1) кількість теплоти, отриману водою:</p>
        <Formula math="Q_{кор} = c_{води}\, m\, (t - t_0)" />
        <Answer id="calc_1" rows={2} />
        <p>2) кількість теплоти, що виділилася в нагрівнику внаслідок проходження струму:</p>
        <Formula math="Q_{повна} = U I \tau" />
        <Answer id="calc_2" rows={2} />
        <p>3) коефіцієнт корисної дії нагрівника:</p>
        <Formula math="\eta = \dfrac{Q_{кор}}{Q_{повна}} \cdot 100\%" />
        <Answer id="calc_3" rows={2} />

        <p>2. Закінчіть заповнення таблиці.</p>
        <Hint title="Корисна і повна теплота">
          <p>Корисна теплота — та, що отримала вода: Q = c m (t − t₀), маса в кілограмах, c води = 4200 Дж/(кг·°C).</p>
          <p>Повна — та, що виділилася в нагрівнику: Q = U I τ. ККД завжди менший за 100 %.</p>
        </Hint>
      </Section>

      <Section title="Скріншоти відео">
        <ImageCanvas
          label="Прикріпіть скріншоти з відео (установка, покази приладів)"
          height={400}
          minHeight={250}
          maxHeight={700}
          maxImages={6}
        />
      </Section>

      <Section title="Аналіз експерименту та його результатів">
        <p>
          Проаналізувавши експеримент і його результати, зробіть висновок, у
          якому зазначте:
        </p>
        <p>1) яку фізичну величину ви вимірювали, за допомогою яких приладів;</p>
        <p>2) який результат отримали;</p>
        <p>3) чому ККД нагрівника набагато менший від 100 %;</p>
        <p>4) які чинники могли вплинути на точність отриманих результатів.</p>
        <Answer id="v1" rows={7} />
        <Hint title="Про що написати у висновку">
          <p>Висновок відповідає на мету роботи. Назвіть, чому ККД нагрівника менший за 100 %, і запишіть отримане значення ККД з одиницями вимірювання.</p>
          <p>Причини похибки шукайте в самому експерименті: нагрівання посудини й повітря, неточне вимірювання часу та температури. Загальні слова на кшталт «прилади неточні» без пояснення — слабкий висновок.</p>
        </Hint>
      </Section>

      <Section title="Творче завдання">
        <p>
          Запишіть план проведення експерименту щодо визначення ККД
          електричного чайника. Які прилади вам знадобляться, якщо фактична
          потужність чайника збігається з номінальною?
        </p>
        <Answer id="v_creative1" rows={7} />
      </Section>
    </LabForm>
  );
}

const lab: LabDefinition = {
  slug: "heater-efficiency-video",
  grade: 8,
  badge: "10.2",
  number: "№ 10",
  title: "Визначення ККД електричного нагрівника",
  variant: "За відео",
  goal:
    "спостерігати теплову дію електричного струму; навчитися вимірювати ККД електричного нагрівника.",
  equipment: "комп'ютер або смартфон з доступом до інтернету, браузер.",
  sheetName: "ККД електричного нагрівника (відео)",
  meta: {
    title:
      "Визначення ККД електричного нагрівника (за відео) — лабораторна робота №10 (8 клас), варіант 2",
    description:
      "Перегляньте відео досліду з електричним нагрівником, запишіть дані до таблиці та визначте ККД нагрівника.",
  },
  Content,
};

export default lab;
