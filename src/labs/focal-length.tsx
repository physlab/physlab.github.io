import katex from "katex";
import "katex/dist/katex.min.css";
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
import { Section, Simulation } from "@/components/lab/lab-shell";
import { Hint } from "@/components/lab/hint";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G9 } from "@/components/lab/oop-g9";

const SIMULATION_URL =
  "https://phet.colorado.edu/sims/html/geometric-optics/latest/geometric-optics_all.html";

/**
 * Renders a LaTeX string with KaTeX directly.
 */
function Formula({ math }: { math: string }) {
  const html = katex.renderToString(math, {
    throwOnError: false,
    displayMode: true,
  });
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

const TRIALS = 5;

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G9[9]} variant="simulation" media={<Simulation src={SIMULATION_URL} title="PhET: Geometric Optics" />} />;
  return (
    <LabForm sheetName="Фокусна відстань розсіювальної лінзи">
      <StudentBlock />

      <Section title="Опис методу вимірювання (адаптовано під симуляцію)">
        <p>
          Розсіювальна лінза не утворює дійсного зображення — її фокус є уявним.
          У реальному досліді фокусну відстань розсіювальної лінзи доводиться
          визначати непрямим методом «уявного предмета» (за допомогою додаткової
          збиральної лінзи й екрана), бо на екрані побачити уявне зображення
          неможливо.
        </p>
        <p>
          У симуляції PhET <strong>Geometric Optics</strong> цей непрямий метод
          не потрібен: симулятор сам показує положення уявного зображення
          (пунктирна лінія та промені, продовжені назад). Достатньо:
        </p>
        <p>1. обрати розсіювальну лінзу (Diverging) напряму;</p>
        <p>
          2. увімкнути позначки <strong>Virtual Image</strong> (уявне
          зображення) та <strong>Labels</strong> (підписи відстаней), а також
          скористатися інструментом <strong>Ruler</strong> (лінійка);
        </p>
        <p>
          3. вимірювати відстань від предмета до лінзи (d) та відповідну
          відстань від лінзи до уявного зображення (f), яку симулятор показує
          напряму.
        </p>
        <p>
          Оптичну силу розсіювальної лінзи, як і в оригінальному методі,
          визначають за формулою:
        </p>
        <Formula math="D = \dfrac{1}{d} - \dfrac{1}{f}" />
        <p>(значення D має бути від&apos;ємним).</p>
      </Section>

      <Section title="Підготовка до експерименту">
        <p>1. Перед тим як виконувати роботу, згадайте:</p>
        <p>1) формулу тонкої лінзи;</p>
        <Answer id="v_thin_lens_formula" rows={3} />

        <p>2) означення оптичної сили лінзи.</p>
        <Answer id="v_optical_power_def" rows={3} />

        <p>
          2. Уважно прочитайте опис методу вимірювання вище та складіть
          детальний план проведення експерименту в симуляції (які позначки
          увімкнути, які відстані вимірювати, скільки випробувань провести).
        </p>
        <Answer id="v_plan" rows={6} />

        <Simulation src={SIMULATION_URL} title="PhET: Geometric Optics" />
      </Section>

      <Section title="Експеримент">
        <p>Проведіть експеримент відповідно до складеного вами плану:</p>
        <p>1. Відкрийте вкладку Lens (лінза) у симуляції.</p>
        <p>2. Оберіть тип лінзи — Diverging (розсіювальна).</p>
        <p>
          3. Увімкніть Virtual Image, Labels і додайте лінійку (Ruler) для
          вимірювань.
        </p>
        <p>
          4. По черзі встановлюйте предмет на {TRIALS} різних відстанях d від
          лінзи. Щоразу зчитуйте відповідну відстань f до уявного зображення
          (модуль значення, яке показує симулятор) і заносьте обидва значення до
          таблиці.
        </p>

        <LabTable>
          <thead>
            <tr>
              <HeaderCell id="h_num" text="№">
                №
              </HeaderCell>
              <HeaderCell id="h_d" text="Відстань d, м">
                Відстань d, м
              </HeaderCell>
              <HeaderCell id="h_f" text="Відстань f, м">
                Відстань f, м
              </HeaderCell>
              <HeaderCell id="h_1d" text="1/d, м⁻¹">
                1/d, м<sup>-1</sup>
              </HeaderCell>
              <HeaderCell id="h_1f" text="1/f, м⁻¹">
                1/f, м<sup>-1</sup>
              </HeaderCell>
              <HeaderCell id="h_D" text="Оптична сила D, дптр">
                Оптична сила D, дптр
              </HeaderCell>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: TRIALS }).map((_, i) => (
              <tr key={i}>
                <Td>{i + 1}</Td>
                <Td>
                  <Cell id={`d${i + 1}`} />
                </Td>
                <Td>
                  <Cell id={`f${i + 1}`} />
                </Td>
                <Td>
                  <Cell id={`inv_d${i + 1}`} />
                </Td>
                <Td>
                  <Cell id={`inv_f${i + 1}`} />
                </Td>
                <Td>
                  <Cell id={`D${i + 1}`} />
                </Td>
              </tr>
            ))}
          </tbody>
        </LabTable>
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>
          1. За даними таблиці знайдіть значення виразів 1/d і 1/f, округліть
          результати до двох значущих цифр і занесіть до таблиці.
        </p>

        <p>
          2. Визначте оптичну силу розсіювальної лінзи за формулою вище,
          округліть результат до двох значущих цифр і закінчіть заповнення
          таблиці.
        </p>

        <p>
          Середнє значення оптичної сили D<sub>сер</sub> = <Cell id="D_avg" />{" "}
          дптр
        </p>

        <p>3. Розрахуйте фокусну відстань розсіювальної лінзи:</p>
        <Formula math="F = \dfrac{1}{D}" />
        <p>
          F = <Cell id="F" /> м
        </p>
        <Hint title="Знаки для розсіювальної лінзи">
          <p>Розсіювальна лінза дає уявне зображення, тому у формулі перед 1/f стоїть знак «мінус».</p>
          <p>Оптична сила і фокусна відстань розсіювальної лінзи від'ємні. Відстані підставляйте в метрах.</p>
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

      <Section title="Аналіз експерименту та його результатів">
        <p>
          Проаналізуйте експеримент і його результати. Сформулюйте висновок, у
          якому:
        </p>

        <p>
          1) зазначте значення фокусної відстані й оптичної сили розсіювальної
          лінзи, які ви отримали;
        </p>
        <Answer id="v1_result" rows={4} />

        <p>
          2) дізнайтесь у вчителя / вчительки (або зі значень, встановлених у
          симуляції для лінзи) паспортне значення оптичної сили лінзи та
          порівняйте його зі значеннями оптичної сили, отриманими в ході
          експерименту;
        </p>
        <Answer id="v2_comparison" rows={4} />

        <p>3) зазначте причини можливої розбіжності результатів.</p>
        <Answer id="v3_discrepancy" rows={4} />
        <Hint title="Про що написати у висновку">
          <p>Висновок відповідає на мету роботи. Назвіть, яку величину ви визначали, і запишіть отримані D і F зі знаком з одиницями вимірювання.</p>
          <p>Причини похибки шукайте в самому експерименті: неточне визначення положення зображення, ціна поділки шкали. Загальні слова на кшталт «прилади неточні» без пояснення — слабкий висновок.</p>
        </Hint>
      </Section>

      <Section title="Творче завдання">
        <p>
          За допомогою пучка світла від лазерної указки оцініть фокусну відстань
          розсіювальної лінзи. Опишіть ваші дії. Порівняйте результати, отримані
          в ході виконання основної частини лабораторної роботи й творчого
          завдання.
        </p>
        <p>
          <em>
            Примітка: справжньої лазерної указки в симуляції немає, але можна
            отримати аналогічний ефект, увімкнувши режим показу одного променя
            (Marginal Rays з мінімальною діафрагмою або єдиний промінь від
            верхівки предмета) і простеживши, як він заломлюється розсіювальною
            лінзою та продовжується назад до уявного фокуса. Якщо є можливість —
            виконайте це завдання з реальною лазерною указкою та розсіювальною
            лінзою.
          </em>
        </p>
        <Answer id="v_creative" rows={8} />
      </Section>
    </LabForm>
  );
}

const lab: LabDefinition = {
  slug: "focal-length",
  grade: 9,
  badge: "9.2",
  variant: "Симуляція PhET",
  number: "№ 9",
  title: "Визначення фокусної відстані та оптичної сили розсіювальної лінзи",
  goal: "визначити фокусну відстань та оптичну силу розсіювальної лінзи.",
  equipment: "комп'ютер або смартфон з доступом до інтернету, браузер.",
  sheetName: "Фокусна відстань розсіювальної лінзи",
  meta: {
    title:
      "Визначення фокусної відстані та оптичної сили розсіювальної лінзи — лабораторна робота №9",
    description:
      "Визначте фокусну відстань та оптичну силу розсіювальної лінзи за допомогою симуляції PhET Geometric Optics.",
  },
  Content,
};

export default lab;
