import {
  LabForm,
  StudentBlock,
  Answer,
  Cell,
  HeaderCell,
  LabTable,
  Td,
} from "@/components/lab/lab-form";
import { Figure, Section } from "@/components/lab/lab-shell";
import { Formula } from "@/components/formula";
import airScheme from "@/assets/hydrostatic-weighing-air-scheme.png";
import waterScheme from "@/assets/hydrostatic-weighing-water-scheme.png";
import { Hint } from "@/components/lab/hint";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopHydrostatic } from "@/components/lab/oop-hydrostatic";
import { HydroBench } from "@/components/lab/hydro-bench";
import type { LabDefinition } from "./types";

const BODIES = [
  { id: "body1", label: "Тіло 1 (наприклад, пластилін)" },
  { id: "body2", label: "Тіло 2 (наприклад, брелок)" },
];

function Content() {
  // Адаптований варіант для учнів з ООП (?oop=3|4|5) — oop-hydrostatic.tsx
  const oop = useOopLevel();
  if (oop) return <OopHydrostatic />;
  return (
    <LabForm sheetName="Гідростатичне зважування (модель)">
      <StudentBlock />

      <Section title="Теоретичні відомості">
        <p>
          Якщо досліджуване тіло тоне у воді, то для визначення його маси
          методом гідростатичного зважування виконують такі дії.
        </p>

        <p>
          <strong>Крок 1.</strong> Вимірюють початкову довжину l₀ пружини.
          Потім тіло підвішують на пружині в повітрі та вимірюють видовження
          x₁ пружини: x₁ = l₁ − l₀ (див. рис. 1). На тіло діють дві сили —
          сила тяжіння й сила пружності, адже дією архімедової сили в
          повітрі можна знехтувати. Тіло перебуває в стані спокою, тому
          сили, що діють на нього, є зрівноваженими:
        </p>
        <Formula math="F_{\text{пруж}} = F_{\text{тяж}}" />
        <p>
          Тут F<sub>пруж</sub> = kx₁ (де k — жорсткість пружини), а F
          <sub>тяж</sub> = mg. Отже, дістанемо:
        </p>
        <Formula math="kx_1 = mg \quad (1)" />

        <Figure
          src={airScheme}
          alt="Рис. 1. Тіло підвішене на пружині в повітрі; діють сила пружності та сила тяжіння"
          className="w-full max-w-xs mx-auto"
        />

        <p>
          <strong>Крок 2.</strong> Вимірюють об&apos;єм V₀ води у
          вимірювальному циліндрі. Потім, зануривши тіло у вимірювальний
          циліндр з водою, вимірюють: 1) об&apos;єм V<sub>т</sub> тіла; 2)
          видовження x₂ пружини: x₂ = l₂ − l₀ (див. рис. 2). Тепер на тіло
          діють три сили: сила тяжіння, сила пружності й архімедова сила.
          Сили зрівноважені:
        </p>
        <Formula math="F_{\text{пруж}} + F_{\text{арх}} = F_{\text{тяж}}" />
        <p>
          Тут F<sub>пруж</sub> = kx₂, а F<sub>арх</sub> = ρ<sub>води</sub>gV
          <sub>т</sub>, тому:
        </p>
        <Formula math="kx_2 + \rho_{\text{води}} g V_{\text{т}} = mg \implies kx_2 = mg - \rho_{\text{води}} g V_{\text{т}} \quad (2)" />

        <Figure
          src={waterScheme}
          alt="Рис. 2. Тіло занурене у вимірювальний циліндр з водою; діють сила пружності, архімедова сила та сила тяжіння"
          className="w-full max-w-xs mx-auto"
        />

        <p>
          Поділивши рівняння (2) на рівняння (1) і виконавши перетворення,
          одержимо формулу для визначення маси тіла:
        </p>
        <Formula math="m = \dfrac{\rho_{\text{води}} V_{\text{т}} x_1}{x_1 - x_2} \quad (3)" />
      </Section>

      <Section title="Підготовка до експерименту">
        <p>1. Уважно прочитайте теоретичні відомості.</p>
        <p>
          2. У цьому варіанті роботи замість реальних приладів використано{" "}
          <strong>модель «Тіло на пружині»</strong>: пружина на штативі,
          лінійка вздовж неї та вимірювальний циліндр із водою. Перемикачем
          «Що показати» можна зняти тіло, підвісити його в повітрі або
          занурити у воду. Довжину пружини зручно зчитувати в лупі.
        </p>
        <p>
          3. Зчитуйте довжину пружини лише тоді, коли вона{" "}
          <strong>заспокоїлась</strong> (не коливається).
        </p>
        <p>4. Визначте ціну поділки шкал вимірювальних приладів моделі.</p>
        <p>
          Ціна поділки лінійки = <Cell id="ruler_division" /> см
        </p>
        <p>
          Ціна поділки вимірювального циліндра = <Cell id="cylinder_division" /> см³
        </p>
      </Section>

      <Section title="Експеримент">
        <p>
          <em>
            Дотримуйтесь інструкції з безпеки. Результати вимірювань відразу
            заносьте до таблиці.
          </em>
        </p>

        <HydroBench />

        <p>
          1. Оберіть тіло й перемикач «Без тіла». Визначте об&apos;єм V₀ води
          у вимірювальному циліндрі та початкову довжину l₀ пружини.
        </p>
        <p>
          2. Перемкніть на «Тіло в повітрі». Дочекайтесь, поки пружина
          заспокоїться, і виміряйте довжину l₁ пружини.
        </p>
        <p>
          3. Перемкніть на «Тіло у воді» (тіло повністю занурене). Дочекайтесь
          спокою пружини й виміряйте довжину l₂ пружини та об&apos;єм V води і
          тіла в циліндрі.
        </p>
        <p>4. Повторіть дослід для іншого тіла.</p>

        <LabTable>
          <thead>
            <tr>
              <HeaderCell id="h1" text="Тіло">
                Тіло
              </HeaderCell>
              <HeaderCell id="h2" text="V0, см³">
                V<sub>0</sub>, см<sup>3</sup>
              </HeaderCell>
              <HeaderCell id="h3" text="V, см³">
                V, см<sup>3</sup>
              </HeaderCell>
              <HeaderCell id="h4" text="Vт, см³">
                V<sub>т</sub>, см<sup>3</sup>
              </HeaderCell>
              <HeaderCell id="h5" text="l0, см">
                l<sub>0</sub>, см
              </HeaderCell>
              <HeaderCell id="h6" text="l1, см">
                l<sub>1</sub>, см
              </HeaderCell>
              <HeaderCell id="h7" text="l2, см">
                l<sub>2</sub>, см
              </HeaderCell>
              <HeaderCell id="h8" text="x1, см">
                x<sub>1</sub>, см
              </HeaderCell>
              <HeaderCell id="h9" text="x2, см">
                x<sub>2</sub>, см
              </HeaderCell>
              <HeaderCell id="h10" text="Маса тіла m, г">
                Маса тіла m, г
              </HeaderCell>
            </tr>
          </thead>
          <tbody>
            {BODIES.map((body) => (
              <tr key={body.id}>
                <Td>{body.label}</Td>
                <Td>
                  <Cell id={`V0_${body.id}`} />
                </Td>
                <Td>
                  <Cell id={`V_${body.id}`} />
                </Td>
                <Td>
                  <Cell id={`Vt_${body.id}`} />
                </Td>
                <Td>
                  <Cell id={`l0_${body.id}`} />
                </Td>
                <Td>
                  <Cell id={`l1_${body.id}`} />
                </Td>
                <Td>
                  <Cell id={`l2_${body.id}`} />
                </Td>
                <Td>
                  <Cell id={`x1_${body.id}`} />
                </Td>
                <Td>
                  <Cell id={`x2_${body.id}`} />
                </Td>
                <Td>
                  <Cell id={`m_${body.id}`} />
                </Td>
              </tr>
            ))}
          </tbody>
        </LabTable>
        <Hint title="Як виміряти об'єм тіла й видовження">
          <p>Об'єм тіла — різниця показів мензурки з тілом і без нього. Під час вимірювання тіло має бути повністю зануреним і не торкатися дна та стінок.</p>
          <p>Довжини пружини l₀, l₁, l₂ вимірюйте від тієї самої точки, коли тягарець не коливається.</p>
        </Hint>
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>Для кожного тіла визначте:</p>

        <p>1) об&apos;єм Vт тіла:</p>
        <Formula math="V_{\text{т}} = V - V_0" />
        <Answer id="calc_1" rows={2} />

        <p>2) видовження x₁ та x₂ пружини:</p>
        <Formula math="x_1 = l_1 - l_0; \quad x_2 = l_2 - l_0" />
        <Answer id="calc_2" rows={2} />

        <p>3) масу m тіла за формулою (3):</p>
        <Formula math="m = \dfrac{\rho_{\text{води}} V_{\text{т}} x_1}{x_1 - x_2}" />
        <Answer id="calc_3" rows={2} />

        <p>Результати обчислень занесіть до таблиці.</p>
        <Hint title="Одиниці у формулі маси">
          <p>Видовження x₁ = l₁ − l₀ і x₂ = l₂ − l₀. У воді видовження менше (x₂ менше за x₁), бо на тіло діє архімедова сила.</p>
          <p>Зручно рахувати в грамах і см³: густина води 1 г/см³, тоді маса вийде в грамах. Довжини в цій формулі можна брати в будь-яких однакових одиницях — вони скорочуються.</p>
        </Hint>
      </Section>

      <Section title="Аналіз експерименту та його результатів">
        <p>
          Проаналізувавши експеримент і його результати, зробіть висновок,
          у якому зазначте:
        </p>

        <p>1) яку фізичну величину і яким способом ви вимірювали;</p>
        <Answer id="v1" rows={4} />

        <p>2) які ще методи вимірювання цієї фізичної величини ви знаєте;</p>
        <Answer id="v2" rows={4} />

        <p>3) у чому перевага опанованого методу.</p>
        <Answer id="v3" rows={4} />
        <Hint title="Про що написати у висновку">
          <p>Висновок відповідає на мету роботи. Назвіть, яку величину ви визначали методом гідростатичного зважування, і запишіть отримані маси тіл з одиницями вимірювання.</p>
          <p>Причини похибки шукайте в самому експерименті: ціна поділки мензурки й лінійки, бульбашки повітря на тілі, коливання пружини. Загальні слова на кшталт «прилади неточні» без пояснення — слабкий висновок.</p>
        </Hint>
      </Section>

      <Section title="Творче завдання">
        <p>
          Обміркуйте й запишіть план проведення експерименту з визначення
          маси тіла, яке не тоне у воді (наприклад, шматка дерева): як
          утримати його під водою?
        </p>
        <Answer id="v_creative_plan" rows={6} />

        <p>Поясніть, як за вашим планом знайти масу такого тіла (модель містить лише тіла, що тонуть):</p>
        <Answer id="v_creative_conclusion" rows={5} />
      </Section>
    </LabForm>
  );
}

const lab: LabDefinition = {
  slug: "hydrostatic-weighing-model",
  grade: 7,
  badge: "9.4",
  number: "№ 9",
  title: "Гідростатичне зважування тіла",
  variant: "Симуляція (модель)",
  goal:
    "опанувати один із методів визначення маси тіла, а саме метод гідростатичного зважування.",
  equipment: "комп'ютер або смартфон з браузером (інтерактивна модель «Тіло на пружині»).",
  sheetName: "Гідростатичне зважування (модель)",
  meta: {
    title:
      "Гідростатичне зважування тіла (модель) — лабораторна робота №9, варіант 4",
    description:
      "Опануйте метод гідростатичного зважування в інтерактивній моделі: визначте масу тіла за допомогою пружини, води та закону Архімеда.",
  },
  Content,
};

export default lab;
