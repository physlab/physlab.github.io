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
import ammeterTotal from "@/assets/parallel-circuit-ammeter-total.png";
import ammeterLamp1 from "@/assets/parallel-circuit-ammeter-lamp1.png";
import ammeterLamp2 from "@/assets/parallel-circuit-ammeter-lamp2.png";
import { Hint } from "@/components/lab/hint";
import type { LabDefinition } from "./types";
import { CircuitBench } from "@/components/lab/circuit-bench";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopParallel } from "@/components/lab/oop-circuits";

function Content() {
  const oop = useOopLevel();
  if (oop) return <OopParallel variant="model" media={<CircuitBench mode="parallel" simple />} />;
  return (
    <LabForm sheetName="Паралельне з’єднання провідників (модель)">
      <StudentBlock />

      <Section title="Підготовка до експерименту">
        <p>
          1. Переконайтеся, що ви знаєте вимоги безпеки під час роботи з
          електричними колами.
        </p>

        <p>
          2. Накресліть схему електричного кола, яке складається з двох
          паралельно з’єднаних ламп, що через ключ з’єднані з джерелом
          струму.
        </p>
        <Answer id="v_scheme_main" rows={5} />

        <p>
          3. Складіть і запишіть план проведення експерименту. Якщо
          вагаєтесь, скористайтеся наведеним далі планом.
        </p>
        <Answer id="v_plan" rows={5} />
      </Section>

      <Section title="Експеримент">
        <p>
          <em>Виконайте дослід на моделі: замкніть ключ, виміряйте напругу на лампах і силу струму в нерозгалуженій частині кола та в кожній лампі (перемикайте місце амперметра). Результати вимірювань відразу заносьте до таблиці.</em>
        </p>
        <CircuitBench mode="parallel" />

        <p>1. Складіть електричне коло за накресленою вами схемою.</p>

        <p>2. Виміряйте напругу U на лампах.</p>

        <p>
          3. Під’єднавши амперметр до відповідної ділянки кола, виміряйте:
        </p>
        <p>
          — силу струму I, який проходить у нерозгалуженій частині кола
          (рис. 1);
        </p>
        <Figure
          src={ammeterTotal}
          alt="Амперметр підключено в нерозгалуженій частині кола для вимірювання загальної сили струму I"
          className="w-64 mx-auto"
        />

        <p>— силу струму I₁ в лампі 1 (рис. 2);</p>
        <Figure
          src={ammeterLamp1}
          alt="Амперметр підключено послідовно з лампою 1 для вимірювання сили струму I1"
          className="w-64 mx-auto"
        />

        <p>— силу струму I₂ в лампі 2 (рис. 3).</p>
        <Figure
          src={ammeterLamp2}
          alt="Амперметр підключено послідовно з лампою 2 для вимірювання сили струму I2"
          className="w-64 mx-auto"
        />

        <p>4. Накресліть схеми відповідних електричних кіл.</p>
        <Answer id="v_scheme_variants" rows={5} />

        <LabTable>
          <thead>
            <tr>
              <HeaderCell id="h1" text="U, В">
                U, В
              </HeaderCell>
              <HeaderCell id="h2" text="I, А">
                I, А
              </HeaderCell>
              <HeaderCell id="h3" text="I1, А">
                I<sub>1</sub>, А
              </HeaderCell>
              <HeaderCell id="h4" text="I2, А">
                I<sub>2</sub>, А
              </HeaderCell>
              <HeaderCell id="h5" text="R1, Ом">
                R<sub>1</sub>, Ом
              </HeaderCell>
              <HeaderCell id="h6" text="R2, Ом">
                R<sub>2</sub>, Ом
              </HeaderCell>
              <HeaderCell id="h7" text="R, Ом">
                R, Ом
              </HeaderCell>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Td>
                <Cell id="U_value" />
              </Td>
              <Td>
                <Cell id="I_value" />
              </Td>
              <Td>
                <Cell id="I1_value" />
              </Td>
              <Td>
                <Cell id="I2_value" />
              </Td>
              <Td>
                <Cell id="R1_value" />
              </Td>
              <Td>
                <Cell id="R2_value" />
              </Td>
              <Td>
                <Cell id="R_value" />
              </Td>
            </tr>
          </tbody>
        </LabTable>
        <Hint title="Як увімкнути прилади">
          <p>Амперметр вмикають послідовно з тим елементом, струм у якому вимірюють, вольтметр — паралельно до нього (до його виводів).</p>
          <p>Затискач «+» приладу з'єднуйте з тим проводом, що йде від «+» джерела. Якщо стрілка відхиляється в інший бік — поміняйте підключення проводів до приладу.</p>
        </Hint>
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>
          Використавши результати вимірювань, обчисліть опір R₁ нитки
          розжарення лампи 1; опір R₂ нитки розжарення лампи 2; опір R
          ділянки кола, яка містить обидві лампи. Результати обчислень
          занесіть до таблиці.
        </p>
        <Formula math="R_1 = \dfrac{U}{I_1}, \qquad R_2 = \dfrac{U}{I_2}, \qquad R = \dfrac{U}{I}" />
        <Answer id="calc_1" rows={2} />
        <Hint title="Що перевірити в паралельному колі">
          <p>Напруга на паралельно з'єднаних лампах однакова, а загальна сила струму дорівнює сумі струмів у вітках: I = I₁ + I₂.</p>
          <p>Загальний опір паралельної ділянки менший за найменший з опорів R₁ і R₂.</p>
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

      <Section title="Аналіз експерименту та його результатів">
        <p>
          Проаналізувавши експеримент і його результати, зробіть висновок, у
          якому зазначте:
        </p>
        <p>
          1) які співвідношення для паралельно з’єднаних провідників ви
          перевіряли та які результати одержали;
        </p>
        <p>2) які чинники могли вплинути на точність одержаних результатів.</p>
        <Answer id="v1" rows={6} />
        <Hint title="Про що написати у висновку">
          <p>Висновок відповідає на мету роботи. Назвіть, які закони паралельного з'єднання ви перевірили, і запишіть порівняння загального струму та опору з розрахунком з одиницями вимірювання.</p>
          <p>Причини похибки шукайте в самому експерименті: ціна поділки приладів, нагрівання ниток ламп, опір контактів. Загальні слова на кшталт «прилади неточні» без пояснення — слабкий висновок.</p>
        </Hint>
      </Section>

      <Section title="Творче завдання">
        <p>
          Запишіть план проведення експерименту, за допомогою якого можна
          визначити опір резистора, якщо наявні амперметр, джерело струму,
          резистор відомого опору та з’єднувальні проводи. Проведіть
          відповідний експеримент.
        </p>
        <Answer id="v_creative1" rows={7} />
      </Section>
    </LabForm>
  );
}

const lab: LabDefinition = {
  slug: "parallel-circuit-model",
  grade: 8,
  badge: "8.5",
  number: "№ 8",
  title: "Дослідження електричного кола з паралельним з'єднанням провідників",
  variant: "Симуляція (модель)",
  goal:
    "експериментально перевірити, що сила струму в нерозгалуженій частині кола дорівнює сумі сил струмів у відгалуженнях; довести, що загальний опір провідників, з’єднаних паралельно, менший від опору кожного з них.",
  equipment: "комп'ютер або смартфон з браузером (модель «Паралельне з’єднання ламп»)",
  sheetName: "Паралельне з’єднання провідників (модель)",
  meta: {
    title:
      "Дослідження кола з паралельним з’єднанням провідників — лабораторна робота №8 (8 клас)",
    description:
      "Перевірте дослідним шляхом закони паралельного з’єднання провідників: суму сил струмів у відгалуженнях та опір ділянки кола.",
  },
  Content,
};

export default lab;
