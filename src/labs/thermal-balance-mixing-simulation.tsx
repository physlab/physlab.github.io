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
import { Figure, Section } from "@/components/lab/lab-shell";
import { Formula } from "@/components/formula";
import calorimeterScheme from "@/assets/calorimeter-scheme.png";
import { Hint } from "@/components/lab/hint";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopMixing } from "@/components/lab/oop-thermal";

const SIMULATION_URL =
  "https://media.pearsoncmg.com/bc/bc_0media_chem/chem_sim/calorimetry/Calor.php";

function Content() {
  const oop = useOopLevel();
  if (oop) return <OopMixing variant="simulation" media={<p><a href={SIMULATION_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">Відкрити симуляцію ↗</a></p>} />;
  return (
    <LabForm sheetName="Тепловий баланс при змішуванні води (симуляція)">
      <StudentBlock />

      <Section title="Теоретичні відомості">
        <p>
          Для багатьох дослідів із вивчення теплових явищ застосовують
          калориметр — пристрій, що складається з двох посудин, які
          розміщені одна в одній і розділені повітряним прошарком (див.
          рисунок). Завдяки невеликій відстані між внутрішньою і зовнішньою
          посудинами, що зумовлює відсутність конвекційних потоків, а також
          унаслідок слабкої теплопровідності повітря теплообмін із довкіллям
          у калориметрі є незначним.
        </p>

        <Figure
          src={calorimeterScheme}
          alt="Схема калориметра: дві посудини, розміщені одна в одній і розділені повітряним прошарком"
          className="w-40 mx-auto"
        />

        <p>
          <em>
            У цьому варіанті роботи використовується симуляція{" "}
            <strong>Calorimetry Simulator</strong>. На відміну від
            попереднього варіанта із симуляцією важеля чи похилої площини,
            тут ви самі задаєте масу й температуру кожної порції води
            числом, а симуляція реально «змішує» їх і виміряє кінцеву
            температуру — тобто величини V₁, V₂, t₁ і t₂ вам відомі точно
            (ви їх встановили), а t — це справжній результат вимірювання
            моделі.
          </em>
        </p>
      </Section>

      <Section title="Підготовка до експерименту">
        <p>1. Ознайомтесь із будовою калориметра.</p>

        <p>2. Згадайте, у чому полягає стан теплової рівноваги.</p>
        <Answer id="v_thermal_equilibrium_def" rows={4} />

        <p>
          3. Відкрийте симуляцію, перейдіть на вкладку <strong>Experiment</strong>{" "}
          і натисніть <strong>Run Experiment</strong>. Ви побачите зліва
          посудину (beaker) на плитці, а справа — калориметр (calorimeter).
          Ознайомтеся з тим, як за допомогою повзунків і випадних меню
          обирають речовину, масу (у грамах) і температуру.
        </p>

        <p>
          <em>
            Сайт із симуляцією не дозволяє відкривати її прямо на цій
            сторінці, тому скористайтеся посиланням нижче — воно відкриє
            симуляцію в новій вкладці браузера.
          </em>
        </p>
        <p>
          <a href={SIMULATION_URL} target="_blank" rel="noopener noreferrer">
            Відкрити Calorimetry Simulator ↗
          </a>
        </p>

        <p>
          Крок (точність) встановлення маси в симуляції = <Cell id="mass_step" /> г
        </p>
        <p>
          Крок (точність) встановлення температури в симуляції = <Cell id="temp_step" /> °С
        </p>
      </Section>

      <Section title="Експеримент">
        <p>
          <em>
            Результати вимірювань і обчислень відразу заносьте до таблиці.
          </em>
        </p>

        <p>
          1. У лівій посудині (Beaker) оберіть рідину <strong>Water</strong>,
          встановіть масу 60–80 г (це буде наш умовний об’єм холодної води,
          оскільки для води 1 г ≈ 1 мл) і невисоку температуру — це «холодна
          вода». Натисніть <strong>Next</strong>.
        </p>
        <p>
          m<sub>1</sub> (задана маса холодної води) = <Cell id="m1_input" /> г&nbsp;&nbsp;
          t<sub>1</sub> = <Cell id="t1_value" /> °С
        </p>

        <p>
          2. У калориметрі (Calorimeter) оберіть рідину <strong>Water</strong>,
          встановіть більшу масу (наприклад, приблизно вдвічі-втричі більшу
          за масу в лівій посудині) і високу температуру — це «гаряча вода».
          Натисніть <strong>Next</strong>.
        </p>
        <p>
          m<sub>2</sub> (задана маса гарячої води) = <Cell id="m2_input" /> г&nbsp;&nbsp;
          t<sub>2</sub> = <Cell id="t2_value" /> °С
        </p>

        <p>
          3. Натисніть <strong>Start</strong> і спостерігайте за показами
          термометра калориметра, доки температура не стабілізується.
          Запишіть кінцеву температуру суміші (t).
        </p>

        <p>
          4. Обчисліть загальний об’єм V як суму заданих на початку об’ємів
          (мас) холодної та гарячої води.
        </p>

        <LabTable>
          <thead>
            <tr>
              <HeaderCell id="h1" text="t1, °C">
                t<sub>1</sub>, °С
              </HeaderCell>
              <HeaderCell id="h2" text="t2, °C">
                t<sub>2</sub>, °С
              </HeaderCell>
              <HeaderCell id="h3" text="t, °C">
                t, °С
              </HeaderCell>
              <HeaderCell id="h4" text="V1, мл">
                V<sub>1</sub>, мл
              </HeaderCell>
              <HeaderCell id="h5" text="V, мл">
                V, мл
              </HeaderCell>
              <HeaderCell id="h6" text="V2, мл">
                V<sub>2</sub>, мл
              </HeaderCell>
              <HeaderCell id="h7" text="m1, кг">
                m<sub>1</sub>, кг
              </HeaderCell>
              <HeaderCell id="h8" text="m2, кг">
                m<sub>2</sub>, кг
              </HeaderCell>
              <HeaderCell id="h9" text="Q1, Дж">
                Q<sub>1</sub>, Дж
              </HeaderCell>
              <HeaderCell id="h10" text="Q2, Дж">
                Q<sub>2</sub>, Дж
              </HeaderCell>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Td>
                <Cell id="t1_value_table" />
              </Td>
              <Td>
                <Cell id="t2_value_table" />
              </Td>
              <Td>
                <Cell id="t_final" />
              </Td>
              <Td>
                <Cell id="V1_value" />
              </Td>
              <Td>
                <Cell id="V_total" />
              </Td>
              <Td>
                <Cell id="V2_value" />
              </Td>
              <Td>
                <Cell id="m1_value" />
              </Td>
              <Td>
                <Cell id="m2_value" />
              </Td>
              <Td>
                <Cell id="Q1_value" />
              </Td>
              <Td>
                <Cell id="Q2_value" />
              </Td>
            </tr>
          </tbody>
        </LabTable>

        <p>
          5. За бажання натисніть <strong>Reset</strong> і повторіть дослід
          іще раз з іншими значеннями мас і температур, щоб перевірити
          закономірність на іншому прикладі.
        </p>
        <Hint title="Як виміряти температуру суміші">
          <p>Після змішування перемішайте воду й дочекайтеся, поки показ термометра перестане змінюватися. Термометр не має торкатися дна чи стінок.</p>
        </Hint>
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>
          1. Оскільки маса холодної води m₁ вам відома точно (ви самі
          встановили її в грамах), просто переведіть її в кілограми:
        </p>
        <Formula math="m_1 = \dfrac{m_1[\text{г}]}{1000}" />
        <Answer id="calc_1" rows={2} />
        <p>За формулою обчисліть кількість теплоти Q₁, одержану холодною водою:</p>
        <Formula math="Q_1 = c_{води}\, m_1\, (t - t_1)" />
        <Answer id="calc_2" rows={2} />

        <p>2. Так само переведіть у кілограми задану масу гарячої води m₂:</p>
        <Formula math="m_2 = \dfrac{m_2[\text{г}]}{1000}" />
        <Answer id="calc_3" rows={2} />
        <p>За формулою обчисліть кількість теплоти Q₂, віддану гарячою водою:</p>
        <Formula math="Q_2 = c_{води}\, m_2\, (t_2 - t)" />
        <Answer id="calc_4" rows={2} />
        <Hint title="Маса з об'єму">
          <p>1 мл води має масу 1 г. Щоб отримати масу в кілограмах, поділіть об'єм у мілілітрах на 1000 (наприклад, 100 мл → 0,1 кг).</p>
          <p>Питома теплоємність води — 4200 Дж/(кг·°C).</p>
        </Hint>
      </Section>

      <Section title="Знімок симуляції">
        <ImageCanvas
          label="Прикріпіть знімок екрана симуляції"
          height={400}
          minHeight={250}
          maxHeight={700}
          maxImages={6}
        />
      </Section>

      <Section title="Аналіз результатів експерименту">
        <p>
          Проаналізуйте експеримент і його результати. Сформулюйте висновок,
          у якому:
        </p>
        <p>
          а) порівняйте кількість теплоти, віддану гарячою водою, і
          кількість теплоти, одержану холодною водою;
        </p>
        <p>
          б) поясніть, чому в цьому варіанті роботи масу й температуру
          вихідних порцій води ви знали точно (на відміну від фізичного
          досліду), і як це впливає на можливу причину розбіжності Q₁ і Q₂;
        </p>
        <p>
          в) зазначте, які чинники (наприклад, теплоємність самого
          калориметра, врахована в моделі симуляції) могли вплинути на
          точність одержаного результату.
        </p>
        <Answer id="v1" rows={7} />
        <Hint title="Чому Q₁ і Q₂ не рівні">
          <p>Гаряча вода віддає частину теплоти не лише холодній воді, а й посудині, термометру та повітрю. Тому віддана нею теплота Q₂ зазвичай більша за Q₁.</p>
          <p>У висновку порівняйте Q₁ і Q₂ та поясніть, куди поділася різниця.</p>
        </Hint>
      </Section>
    </LabForm>
  );
}

const lab: LabDefinition = {
  slug: "thermal-balance-mixing-simulation",
  grade: 8,
  badge: "3.3",
  number: "№ 3",
  title: "Вивчення теплового балансу за умови змішування води різної температури",
  variant: "Симуляція",
  goal:
    "визначити кількість теплоти, віддану гарячою водою, і кількість теплоти, одержану холодною водою, у результаті змішування води різної температури, за допомогою симуляції; порівняти результати.",
  equipment: "комп'ютер або смартфон з доступом до інтернету, браузер.",
  sheetName: "Тепловий баланс при змішуванні води (симуляція)",
  meta: {
    title:
      "Вивчення теплового балансу (симуляція) — лабораторна робота №3 (8 клас), варіант 3",
    description:
      "Перевірте за допомогою онлайн-симуляції калориметра закон теплового балансу для двох порцій води різної температури.",
  },
  Content,
};

export default lab;
