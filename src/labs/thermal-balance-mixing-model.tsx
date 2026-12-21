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
import { CalorimeterBench } from "@/components/lab/calorimeter-bench";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopMixing } from "@/components/lab/oop-thermal";

function Content() {
  const oop = useOopLevel();
  if (oop) return <OopMixing variant="model" media={<CalorimeterBench mode="mixing" simple />} />;
  return (
    <LabForm sheetName="Тепловий баланс при змішуванні води (модель)">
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
      </Section>

      <Section title="Підготовка до експерименту">
        <p>1. Ознайомтесь із будовою калориметра.</p>

        <p>2. Згадайте, у чому полягає стан теплової рівноваги.</p>
        <Answer id="v_thermal_equilibrium_def" rows={4} />

        <p>3. Визначте ціну поділки шкал вимірювальних приладів.</p>
        <p>
          Ціна поділки мірного циліндра = <Cell id="cylinder_division" /> мл
        </p>
        <p>
          Ціна поділки термометра = <Cell id="thermometer_division" /> °С
        </p>
      </Section>

      <Section title="Експеримент">
        <p>
          <em>Виконайте дослід на моделі: виміряйте температуру холодної води в циліндрі й гарячої в калориметрі, влийте холодну воду, дочекайтеся встановлення температури, потім перелийте всю воду в циліндр. Результати вимірювань відразу заносьте до таблиці.</em>
        </p>
        <CalorimeterBench mode="mixing" />

        <p>
          1. Налийте в мірний циліндр 60–80 мл холодної води. Визначте її
          об’єм (V₁) і виміряйте її температуру (t₁).
        </p>

        <p>
          2. Налийте в калориметр гарячої води (1/3 внутрішньої посудини
          калориметра) і виміряйте її температуру (t₂).
        </p>

        <p>
          3. Не виймаючи з калориметра термометр, із мірного циліндра
          вилийте в калориметр холодну воду. Обережно перемішуючи суміш
          мішалкою, стежте за показами термометра. Щойно змінення
          температури стане непомітним, запишіть температуру суміші (t).
        </p>

        <p>
          4. Обережно вийміть термометр із води, осушіть паперовою серветкою
          та покладіть у футляр.
        </p>

        <p>
          5. Перелийте всю воду з калориметра в мірний циліндр, виміряйте
          загальний об’єм V води.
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
                <Cell id="t1_value" />
              </Td>
              <Td>
                <Cell id="t2_value" />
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
        <Hint title="Як виміряти температуру суміші">
          <p>Після змішування перемішайте воду й дочекайтеся, поки показ термометра перестане змінюватися. Термометр не має торкатися дна чи стінок.</p>
        </Hint>
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>1. Визначте масу m₁ холодної води за формулою:</p>
        <Formula math="m_1 = \rho_{води} V_1" />
        <Answer id="calc_1" rows={2} />
        <p>За формулою обчисліть кількість теплоти Q₁, одержану холодною водою:</p>
        <Formula math="Q_1 = c_{води}\, m_1\, (t - t_1)" />
        <Answer id="calc_2" rows={2} />

        <p>2. Визначте об’єм V₂ гарячої води за формулою:</p>
        <Formula math="V_2 = V - V_1" />
        <Answer id="calc_3" rows={2} />
        <p>Визначте масу m₂ гарячої води за формулою:</p>
        <Formula math="m_2 = \rho_{води} V_2" />
        <Answer id="calc_4" rows={2} />
        <p>За формулою обчисліть кількість теплоти Q₂, віддану гарячою водою:</p>
        <Formula math="Q_2 = c_{води}\, m_2\, (t_2 - t)" />
        <Answer id="calc_5" rows={2} />
        <Hint title="Маса з об'єму">
          <p>1 мл води має масу 1 г. Щоб отримати масу в кілограмах, поділіть об'єм у мілілітрах на 1000 (наприклад, 100 мл → 0,1 кг).</p>
          <p>Питома теплоємність води — 4200 Дж/(кг·°C).</p>
        </Hint>
      </Section>

      <Section title="Знімок екрана моделі">
        <ImageCanvas
          label="Прикріпіть знімок екрана моделі"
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
        <p>а) порівняйте кількість теплоти, віддану гарячою водою, і кількість теплоти, одержану холодною водою;</p>
        <p>б) зазначте причину можливої розбіжності результатів.</p>
        <Answer id="v1" rows={6} />
        <Hint title="Чому Q₁ і Q₂ не рівні">
          <p>Гаряча вода віддає частину теплоти не лише холодній воді, а й посудині, термометру та повітрю. Тому віддана нею теплота Q₂ зазвичай більша за Q₁.</p>
          <p>У висновку порівняйте Q₁ і Q₂ та поясніть, куди поділася різниця.</p>
        </Hint>
      </Section>
    </LabForm>
  );
}

const lab: LabDefinition = {
  slug: "thermal-balance-mixing-model",
  grade: 8,
  badge: "3.4",
  number: "№ 3",
  title: "Вивчення теплового балансу за умови змішування води різної температури",
  variant: "Симуляція (модель)",
  goal:
    "визначити кількість теплоти, віддану гарячою водою, і кількість теплоти, одержану холодною водою, у результаті змішування води різної температури; порівняти результати.",
  equipment: "комп'ютер або смартфон з браузером (модель «Калориметр»)",
  sheetName: "Тепловий баланс при змішуванні води (модель)",
  meta: {
    title:
      "Вивчення теплового балансу — лабораторна робота №3 (8 клас)",
    description:
      "Визначте дослідним шляхом кількість теплоти, віддану гарячою водою й одержану холодною водою при змішуванні, і порівняйте результати.",
  },
  Content,
};

export default lab;
