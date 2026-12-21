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
import { Section } from "@/components/lab/lab-shell";
import { Formula } from "@/components/formula";
import { Hint } from "@/components/lab/hint";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopParallel } from "@/components/lab/oop-circuits";

const SIMULATION_URL = "https://www.tinkercad.com/circuits";

function Content() {
  const oop = useOopLevel();
  if (oop) return <OopParallel variant="simulation" media={<p><a href={SIMULATION_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">Відкрити симуляцію ↗</a></p>} />;
  return (
    <LabForm sheetName="Паралельне з’єднання провідників (симуляція Tinkercad)">
      <StudentBlock />

      <Section title="Підготовка до експерименту">
        <p>
          1. Накресліть схему електричного кола, яке складається з двох
          паралельно з’єднаних ламп, що через ключ з’єднані з джерелом
          струму.
        </p>
        <Answer id="v_scheme_main" rows={5} />

        <p>2. Складіть і запишіть план проведення експерименту.</p>
        <Answer id="v_plan" rows={5} />

        <p>
          3. Відкрийте Tinkercad Circuits за посиланням нижче (потрібен
          безкоштовний облік Autodesk / Tinkercad — за потреби зареєструйтеся
          електронною поштою), натисніть <strong>Create new Circuit</strong>{" "}
          і перейдіть до порожнього робочого поля.
        </p>
        <p>
          <em>
            Сайт Tinkercad не дозволяє відкривати редактор прямо на цій
            сторінці, тому скористайтеся посиланням нижче — воно відкриє
            Tinkercad у новій вкладці браузера.
          </em>
        </p>
        <p>
          <a href={SIMULATION_URL} target="_blank" rel="noopener noreferrer">
            Відкрити Tinkercad Circuits ↗
          </a>
        </p>

        <p>
          4. У панелі компонентів справа знайдіть і додайте на робоче поле:{" "}
          <strong>Battery</strong> (джерело струму, наприклад 9 В),{" "}
          <strong>Slide Switch</strong> (ключ), дві <strong>Lamp</strong> (лампи)
          та <strong>Multimeter</strong> (мультиметр — використовуватимете
          його як амперметр і як вольтметр). З’єднайте елементи проводами
          відповідно до вашої схеми, розмістивши обидві лампи паралельно.
        </p>
      </Section>

      <Section title="Експеримент">
        <p>
          <em>Результати вимірювань відразу заносьте до таблиці.</em>
        </p>

        <p>
          1. Зберіть електричне коло за накресленою вами схемою й натисніть{" "}
          <strong>Start Simulation</strong>.
        </p>

        <p>
          2. Клацніть на мультиметрі, оберіть режим вимірювання напруги (DC
          Voltage), підключіть його щупи паралельно до лампи і виміряйте
          напругу U на лампах.
        </p>

        <p>
          3. Оберіть на мультиметрі режим вимірювання струму (DC Current).
          Пам’ятайте: амперметр (мультиметр у режимі струму) підключають{" "}
          <strong>послідовно</strong> — для цього доведеться розірвати провід
          у потрібному місці та вставити мультиметр у розрив. Виміряйте:
        </p>
        <p>— силу струму I, який проходить у нерозгалуженій частині кола;</p>
        <p>— силу струму I₁ в лампі 1;</p>
        <p>— силу струму I₂ в лампі 2.</p>

        <p>
          4. Накресліть схеми відповідних електричних кіл (для вимірювання
          I, I₁ та I₂).
        </p>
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

        <p>
          <em>
            Примітка: мультиметр у Tinkercad має власний внутрішній опір і
            може незначно впливати на показання (особливо в режимі
            амперметра), тому одержані значення можуть трохи відрізнятися
            від «ідеальних» розрахункових.
          </em>
        </p>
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
          Проаналізувавши експеримент і його результати, зробіть висновок, у
          якому зазначте:
        </p>
        <p>
          1) які співвідношення для паралельно з’єднаних провідників ви
          перевіряли та які результати одержали;
        </p>
        <p>
          2) які чинники (зокрема, особливості моделі мультиметра в
          Tinkercad) могли вплинути на точність одержаних результатів.
        </p>
        <Answer id="v1" rows={6} />
        <Hint title="Про що написати у висновку">
          <p>Висновок відповідає на мету роботи. Назвіть, які закони паралельного з'єднання ви перевірили, і запишіть порівняння загального струму та опору з розрахунком з одиницями вимірювання.</p>
          <p>Причини похибки шукайте в самому експерименті: ціна поділки приладів, нагрівання ниток ламп, опір контактів. Загальні слова на кшталт «прилади неточні» без пояснення — слабкий висновок.</p>
        </Hint>
      </Section>

      <Section title="Творче завдання">
        <p>
          Запишіть план проведення експерименту, за допомогою якого можна
          визначити опір резистора, якщо наявні амперметр (мультиметр),
          джерело струму, резистор відомого опору та з’єднувальні проводи.
          Проведіть відповідний експеримент у Tinkercad.
        </p>
        <Answer id="v_creative1" rows={7} />
      </Section>
    </LabForm>
  );
}

const lab: LabDefinition = {
  slug: "parallel-circuit-simulation-tinkercad",
  grade: 8,
  badge: "8.4",
  number: "№ 8",
  title: "Дослідження електричного кола з паралельним з'єднанням провідників",
  variant: "Симуляція Tinkercad",
  goal:
    "експериментально перевірити, що сила струму в нерозгалуженій частині кола дорівнює сумі сил струмів у відгалуженнях; довести, що загальний опір провідників, з’єднаних паралельно, менший від опору кожного з них.",
  equipment:
    "комп'ютер або смартфон з доступом до інтернету, браузер, безкоштовний облік Tinkercad.",
  sheetName: "Паралельне з’єднання провідників (симуляція Tinkercad)",
  meta: {
    title:
      "Дослідження паралельного з’єднання провідників (симуляція Tinkercad) — лабораторна робота №8 (8 клас), варіант 4",
    description:
      "Зберіть коло з паралельним з’єднанням двох ламп у Tinkercad Circuits та перевірте закони паралельного з’єднання за допомогою мультиметра.",
  },
  Content,
};

export default lab;
