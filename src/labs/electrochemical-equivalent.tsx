import { Simulation } from "@/components/lab/lab-shell";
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
import { Figure, Section } from "@/components/lab/lab-shell";
import electrodeHolder from "@/assets/electrochemical-equivalent-electrode-holder.png";
import circuitScheme from "@/assets/electrochemical-equivalent-circuit-scheme.png";
import { Hint } from "@/components/lab/hint";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G9 } from "@/components/lab/oop-g9";

/**
 * Renders a LaTeX string with KaTeX directly (no react-katex wrapper).
 */
function Formula({ math }: { math: string }) {
  const html = katex.renderToString(math, {
    throwOnError: false,
    displayMode: true,
  });
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G9[2]} variant="video" media={<Simulation src="https://www.youtube.com/embed/-ssN4liKmPU" title="Відеоексперимент" />} />;
  return (
    <LabForm sheetName="Електрохімічний еквівалент">
      <StudentBlock />

      <Section title="Підготовка до експерименту">
        <p>1. З першого закону Фарадея для електролізу</p>
        <Formula math="m = kIt" />
        <p>отримайте формулу для визначення електрохімічного еквівалента.</p>
        <Answer id="v_formula" rows={3} />

        <p>
          2. Запишіть план проведення експерименту щодо визначення
          електрохімічного еквівалента.
        </p>
        <Answer id="v_plan" rows={6} />
      </Section>

      <Section title="Експеримент">
        <p>
          <em>
            Дотримуйтесь інструкції з безпеки. Результати вимірювань відразу
            заносьте до таблиці.
          </em>
        </p>

        <p>1. Закріпіть електроди в тримачі (рис. 1).</p>
        <Figure
          src={electrodeHolder}
          alt="Тримач з електродами"
          className="w-full max-w-sm mx-auto"
        />
        <p>
          2. Занурте електроди, закріплені в тримачі, в розчин електроліту на
          2–3 хв, потім дістаньте їх і промокніть серветкою.
        </p>
        <p>
          3. Вийміть один з електродів із тримача. На верхній частині електрода
          зробіть будь-яку позначку — цей електрод слугуватиме катодом.
        </p>
        <p>
          4. Зважте електрод із позначкою з точністю до 10 мг і знову закріпіть
          електрод у тримачі.
        </p>
        <p>5. Складіть електричне коло за схемою на рис. 2.</p>
        <Figure
          src={circuitScheme}
          alt="Схема електричного кола для електролізу"
          className="w-full max-w-sm mx-auto"
        />
        <p>
          <strong>Зверніть увагу:</strong> електрод, який слугуватиме катодом
          (електрод із позначкою), приєднують до негативного полюса джерела
          струму; ключ при цьому має бути розімкнений.
        </p>
        <p>
          6. Занурте електроди в розчин купрум(ІІ) сульфату, замкніть ключ і за
          допомогою реостата встановіть силу струму в колі не більше 1 А.
          Зафіксуйте час початку електролізу.
        </p>
        <p>
          7. Здійснюйте електроліз протягом 15 хв, увесь час слідкуючи за
          показом амперметра та підтримуючи за допомогою реостата силу струму в
          колі незмінною.
        </p>
        <p>
          8. Після закінчення часу, відведеного для електролізу, розімкніть
          коло, вийміть електрод із шаром міді з тримача, обережно промокніть
          його серветкою та зважте.
        </p>
        <p>
          У разі відсутності обладнання, проводимо спостереження за процесом
          електролізу та вимірюємо силу струму і час за відео:{" "}
          <a
            href="https://youtu.be/-ssN4liKmPU"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://youtu.be/-ssN4liKmPU
          </a>
        </p>
        <iframe
          width="800"
          height="450"
          src="https://www.youtube.com/embed/-ssN4liKmPU"
          title="ЛР 2 Визначення електрохімічного еквівалента речовини"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        ></iframe>
        <LabTable>
          <thead>
            <tr>
              <HeaderCell id="h1" text="Сила струму I, А">
                Сила струму I, А
              </HeaderCell>
              <HeaderCell id="h2" text="Час електролізу t, с">
                Час електролізу t, с
              </HeaderCell>
              <HeaderCell id="h3" text="Маса катода на початок досліду m0, г">
                Маса катода на початок досліду m<sub>0</sub>, г
              </HeaderCell>
              <HeaderCell id="h4" text="Маса катода після досліду m, г">
                Маса катода після досліду m, г
              </HeaderCell>
              <HeaderCell id="h5" text="Маса міді, що виділилася ∆m, мг">
                Маса міді, що виділилася ∆m, мг
              </HeaderCell>
              <HeaderCell id="h6" text="Електрохімічний еквівалент k, мг/Кл">
                Електрохімічний еквівалент k, мг/Кл
              </HeaderCell>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Td>
                <Cell id="I" />
              </Td>
              <Td>
                <Cell id="t_exp" />
              </Td>
              <Td>
                <Cell id="m0" />
              </Td>
              <Td>
                <Cell id="m" />
              </Td>
              <Td>
                <Cell id="delta_m" />
              </Td>
              <Td>
                <Cell id="k" />
              </Td>
            </tr>
          </tbody>
        </LabTable>
        <Hint title="Як провести електроліз">
          <p>Під час досліду підтримуйте силу струму сталою за допомогою реостата.</p>
          <p>Катод перед другим зважуванням обережно промийте й висушіть — інакше вода збільшить масу.</p>
        </Hint>
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>Результати обчислень відразу заносьте до таблиці.</p>

        <p>1. Визначте масу міді, що виділилася на катоді:</p>
        <Formula math="\Delta m = m - m_0" />
        <p>Результат подайте в міліграмах.</p>
        <Answer id="calc_1" rows={2} />

        <p>2. Знайдіть значення електрохімічного еквівалента міді:</p>
        <Formula math="k = \dfrac{\Delta m}{I \, t}" />
        <p>Результат округліть до двох значущих цифр.</p>
        <Answer id="calc_2" rows={2} />
        <Hint title="Одиниці електрохімічного еквівалента">
          <p>k = Δm/(I t): масу — в кілограмах (1 мг = 10⁻⁶ кг), час — у секундах, силу струму — в амперах. Тоді k вийде в кг/Кл.</p>
          <p>Табличне значення для міді — близько 3,3 · 10⁻⁷ кг/Кл.</p>
        </Hint>
      </Section>
      <Section title="Фото установки">
        <ImageCanvas
          label="Прикріпіть фото установки"
          height={400}
          minHeight={250}
          maxHeight={700}
          maxImages={6}
        />
      </Section>

      <Section title="Аналіз експерименту та його результатів">
        <p>
          Проаналізуйте експеримент і його результати. Зробіть висновок, у якому
          зазначте:
        </p>

        <p>1) яке явище ви досліджували;</p>
        <Answer id="v1" rows={5} />

        <p>2) які фізичні величини вимірювали;</p>
        <Answer id="v2" rows={5} />

        <p>
          3) чи збіглося виміряне значення електрохімічного еквівалента міді з
          табличним;
        </p>
        <Answer id="v3" rows={5} />

        <p>4) у чому, на вашу думку, причина розбіжності.</p>
        <Answer id="v4" rows={5} />
        <Hint title="Про що написати у висновку">
          <p>Висновок відповідає на мету роботи. Назвіть, яку величину ви визначали, і запишіть отримане значення k і порівняння з табличним з одиницями вимірювання.</p>
          <p>Причини похибки шукайте в самому експерименті: коливання сили струму, неточне зважування, залишки розчину на катоді. Загальні слова на кшталт «прилади неточні» без пояснення — слабкий висновок.</p>
        </Hint>
      </Section>

      <Section title="Творче завдання">
        <p>
          Запропонуйте спосіб визначити масу хлору, що виділяється на аноді за
          певний час електролізу водного розчину натрій хлориду (кухонної солі),
          якщо є таке обладнання: джерело живлення, з'єднувальні проводи, два
          набори для електролізу (дві склянки, два тримачі, чотири електроди),
          терези, водний розчин купрум(ІІ) сульфату, водний розчин натрій
          хлориду, таблиця електрохімічних еквівалентів.
        </p>
        <Answer id="v_creative" rows={8} />
      </Section>
    </LabForm>
  );
}

const lab: LabDefinition = {
  slug: "electrochemical-equivalent",
  grade: 9,
  badge: "2.2",
  number: "№ 2",
  title: "Визначення електрохімічного еквівалента речовини",
  variant: "За відео",
  goal: "дослідити електроліз водного розчину купрум(ІІ) сульфату та виміряти електрохімічний еквівалент міді.",
  equipment:
    "терези з важками (або електронні ваги); амперметр; годинник; ключ; реостат; з'єднувальні проводи; джерело постійного струму; склянка з водним розчином купрум(ІІ) сульфату; вугільні або мідні електроди; тримач; паперові серветки.",
  sheetName: "Електрохімічний еквівалент",
  meta: {
    title:
      "Визначення електрохімічного еквівалента речовини — лабораторна робота №2",
    description:
      "Дослідіть електроліз водного розчину купрум(ІІ) сульфату та визначте електрохімічний еквівалент міді.",
  },
  Content,
};

export default lab;
