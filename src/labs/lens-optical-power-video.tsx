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
import fig1 from "@/assets/lens-fig1-converging.png";
import fig2 from "@/assets/lens-fig2-diverging-setup.png";
import fig3 from "@/assets/lens-fig3-virtual-image.png";
import fig4 from "@/assets/lens-fig4-system.png";
import { Hint } from "@/components/lab/hint";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G11 } from "@/components/lab/oop-g11";
const EXPERIMENT_VIDEO = "https://www.youtube.com/embed/abpiWxrDZC4";

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G11[6]} variant="video" media={<Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />} />;
  return (
    <LabForm sheetName="Оптична сила лінзи (відео)">
      <StudentBlock />

      <Section title="Підготовка до експерименту">
        <p>
          Запишіть формулу тонкої лінзи, проаналізуйте її та подумайте, які
          вимірювання вам слід зробити, щоб визначити оптичну силу лінзи.
        </p>
        <Answer id="v_prep" rows={4} />

        <p>
          У цьому варіанті роботи ви не проводите вимірювання самостійно, а
          переглядаєте відео з готовими дослідами. Уважно перегляньте відео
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
          <strong>Дослід 1. Вимірювання оптичної сили збиральної лінзи</strong>
        </p>

        <Figure
          src={fig1}
          alt="Рис. 1. Установка для досліду 1: джерело світла, збиральна лінза, екран; відстані d1 і f1"
          className="w-full max-w-lg mx-auto"
        />

        <p>
          Запишіть відстань d<sub>1</sub> від джерела світла до збиральної
          лінзи і відстань f<sub>1</sub> від збиральної лінзи до екрана
          (чітке збільшене зображення на екрані).
        </p>

        <p>
          <strong>Дослід 2. Вимірювання оптичної сили розсіювальної лінзи</strong>
        </p>

        <Figure
          src={fig2}
          alt="Рис. 2. Установка для досліду 2: джерело світла, розсіювальна лінза, збиральна лінза, екран"
          className="w-full max-w-lg mx-auto"
        />

        <Figure
          src={fig3}
          alt="Рис. 3. Побудова зображення S1 точки S у розсіювальній лінзі; відстані d2 і f2"
          className="w-full max-w-sm mx-auto"
        />

        <p>
          Запишіть відстань d<sub>2</sub> від джерела світла (S) до
          розсіювальної лінзи і відстань f<sub>2</sub> від місця, де була
          розсіювальна лінза, до нового положення джерела світла (S<sub>1</sub>)
          (див. рис. 3).
        </p>

        <p>
          <strong>
            Дослід 3. Вимірювання оптичної сили системи лінз, складених упритул
          </strong>
        </p>

        <Figure
          src={fig4}
          alt="Рис. 4. Установка для досліду 3: розсіювальна і збиральна лінзи впритул, відстані d3 і f3"
          className="w-full max-w-lg mx-auto"
        />

        <p>
          Запишіть відстань d<sub>3</sub> від джерела світла до системи лінз і
          відстань f<sub>3</sub> від системи лінз до екрана.
        </p>
      </Section>

      <Section title="Результати вимірювань">

        <p>
          Стовпці таблиці: Збиральна лінза · Розсіювальна лінза · Система лінз.
        </p>
        <LabTable>
          <thead>
            <tr>
              <HeaderCell id="h1" text="Збиральна лінза: d1, м">
                d<sub>1</sub>, м
              </HeaderCell>
              <HeaderCell id="h2" text="Збиральна лінза: f1, м">
                f<sub>1</sub>, м
              </HeaderCell>
              <HeaderCell id="h3" text="Збиральна лінза: D1, дптр">
                D<sub>1</sub>, дптр
              </HeaderCell>
              <HeaderCell id="h4" text="Збиральна лінза: F1, м">
                F<sub>1</sub>, м
              </HeaderCell>
              <HeaderCell id="h5" text="Розсіювальна лінза: d2, м">
                d<sub>2</sub>, м
              </HeaderCell>
              <HeaderCell id="h6" text="Розсіювальна лінза: f2, м">
                f<sub>2</sub>, м
              </HeaderCell>
              <HeaderCell id="h7" text="Розсіювальна лінза: D2, дптр">
                D<sub>2</sub>, дптр
              </HeaderCell>
              <HeaderCell id="h8" text="Розсіювальна лінза: F2, м">
                F<sub>2</sub>, м
              </HeaderCell>
              <HeaderCell id="h9" text="Система лінз: d3, м">
                d<sub>3</sub>, м
              </HeaderCell>
              <HeaderCell id="h10" text="Система лінз: f3, м">
                f<sub>3</sub>, м
              </HeaderCell>
              <HeaderCell id="h11" text="Система лінз: D3, дптр">
                D<sub>3</sub>, дптр
              </HeaderCell>
              <HeaderCell id="h12" text="Система лінз: F3, м">
                F<sub>3</sub>, м
              </HeaderCell>
              <HeaderCell id="h13" text="εD, %">
                ε<sub>D</sub>, %
              </HeaderCell>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Td>
                <Cell id="d1" />
              </Td>
              <Td>
                <Cell id="f1" />
              </Td>
              <Td>
                <Cell id="D1" />
              </Td>
              <Td>
                <Cell id="F1" />
              </Td>
              <Td>
                <Cell id="d2" />
              </Td>
              <Td>
                <Cell id="f2" />
              </Td>
              <Td>
                <Cell id="D2" />
              </Td>
              <Td>
                <Cell id="F2" />
              </Td>
              <Td>
                <Cell id="d3" />
              </Td>
              <Td>
                <Cell id="f3" />
              </Td>
              <Td>
                <Cell id="D3" />
              </Td>
              <Td>
                <Cell id="F3" />
              </Td>
              <Td>
                <Cell id="eps" />
              </Td>
            </tr>
          </tbody>
        </LabTable>
      </Section>

      <Section title="Фото">
        <ImageCanvas
          label="Прикріпіть фото (установка, скриншоти)"
          height={400}
          minHeight={250}
          maxHeight={700}
          maxImages={6}
        />
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>
          1. Скориставшись формулами, визначте для кожного досліду оптичну силу і фокусну відстань лінзи (системи лінз):
        </p>
        <Formula math="D = \dfrac{1}{d} + \dfrac{1}{f}; \qquad F = \dfrac{1}{D}" />
        <p>
          <em>Зверніть увагу:</em> для досліду 2 відстань f<sub>2</sub> від
          лінзи до зображення слід брати зі знаком «−», оскільки S<sub>1</sub>{" "}
          — це уявне зображення джерела світла S у розсіювальній лінзі.
        </p>
        <Answer id="calc_1" rows={2} />

        <p>
          2. Оцініть відносну похибку експерименту, скориставшись формулою:
        </p>
        <Formula math="\varepsilon_D = \left| 1 - \dfrac{D_1 + D_2}{D_3} \right| \cdot 100\%" />
        <Answer id="calc_2" rows={2} />
        <p>Результат занесіть до таблиці.</p>
        <Hint title="Знаки й система лінз">
          <p>Відстані — у метрах. Для уявного зображення відстань f береться зі знаком «мінус».</p>
          <p>Оптична сила системи тонких лінз, складених разом, дорівнює сумі оптичних сил лінз: D₃ ≈ D₁ + D₂.</p>
        </Hint>
      </Section>

      <Section title="Аналіз експерименту та його результатів">
        <p>
          Проаналізуйте експеримент і його результати. Сформулюйте висновок, у
          якому зазначте:
        </p>
        <p>1) яку фізичну величину ви визначали;</p>
        <Answer id="v1" rows={4} />
        <p>2) який результат отримали;</p>
        <Answer id="v2" rows={4} />
        <p>3) у чому причини можливої похибки експерименту.</p>
        <Answer id="v3" rows={4} />
        <Hint title="Про що написати у висновку">
          <p>Висновок відповідає на мету роботи. Назвіть, яку величину ви визначали, і запишіть оптичні сили лінз і системи з одиницями вимірювання.</p>
          <p>Причини похибки шукайте в самому експерименті: неточне визначення положення чіткого зображення, відстань між лінзами в системі. Загальні слова на кшталт «прилади неточні» без пояснення — слабкий висновок.</p>
        </Hint>
      </Section>

      <Section title="Творче завдання">
        <p>
          Вважаючи, що глибина f очного дна (відстань від оптичного центра
          оптичної системи «око» до сітківки) дорівнює 15 мм, оцініть
          найбільшу оптичну силу вашого ока. Для цього закрийте одне око, а
          напроти другого розмістіть «ширму» — два розсунуті пальці. Дивлячись
          через «ширму» на зубочистку, повільно наближайте її до «ширми» доти,
          доки зубочистка не почне роздвоюватися. Виміряйте відстань d від
          зубочистки до ока і, скориставшись формулою тонкої лінзи, визначте
          найбільшу оптичну силу ока (D<sub>max</sub>).
        </p>
        <p>
          d = <Cell id="d_eye" /> м&nbsp;&nbsp;&nbsp; f = 0,015 м
          &nbsp;&nbsp;&nbsp; D<sub>max</sub> = <Cell id="D_max" /> дптр
        </p>
        <Formula math="D_{\max} = \dfrac{1}{d} + \dfrac{1}{f}" />
      </Section>
    </LabForm>
  );
}

const lab: LabDefinition = {
  slug: "exp6-lens-optical-power-video",
  grade: 11,
  badge: "6.4",
  number: "№ 6",
  title: "Вимірювання оптичної сили лінзи та системи лінз",
  variant: "За відео",
  goal: "визначити оптичні сили збиральної та розсіювальної лінз; переконатися, що оптична сила D системи двох тонких лінз, складених упритул, дорівнює сумі оптичних сил цих лінз: D = D₁ + D₂.",
  equipment: "комп'ютер або смартфон з доступом до інтернету, браузер.",
  sheetName: "Оптична сила лінзи (відео)",
  meta: {
    title:
      "Вимірювання оптичної сили лінзи та системи лінз (за відео) — експериментальна робота №6, варіант 3",
    description:
      "Перегляньте відео вимірювання оптичної сили збиральної, розсіювальної лінз та системи лінз і опрацюйте результати.",
  },
  Content,
};

export default lab;
