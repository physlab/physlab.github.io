import { LabForm, StudentBlock, Answer, Cell, HeaderCell, LabTable, Td } from "@/components/lab/lab-form";
import { Section } from "@/components/lab/lab-shell";
import { Formula } from "@/components/formula";
import { Hint } from "@/components/lab/hint";
import { useOopLevel } from "@/components/lab/oop-context";
import { FloatBench } from "@/components/lab/float-bench";
import { OopFloating } from "@/components/lab/oop-floating";
import { OOP_GRADING_FLOATING } from "./grading";
import type { LabDefinition } from "./types";

const HEAD = ["№ досліду", "V0, см³", "V, см³", "Vп, см³", "m, г", "ρп, г/см³", "ρр, г/см³", "Порівняння ρп і ρр", "Явище"];

function Content() {
  const oop = useOopLevel();
  if (oop) return <OopFloating />;
  return (
    <LabForm sheetName="Умови плавання тіл (модель)" oopGrading={OOP_GRADING_FLOATING}>
      <StudentBlock />

      <Section title="Підготовка до експерименту">
        <p>1) Які сили діють на тіло, занурене в рідину?</p>
        <Answer id="v_forces" rows={4} />
        <p>2) За якими формулами визначають силу тяжіння, архімедову силу, середню густину тіла?</p>
        <Answer id="v_formulas" rows={4} />
        <p>3) Якими є умови плавання тіл?</p>
        <Answer id="v_floating_conditions" rows={4} />
        <p>Ціна поділки циліндра (у лупі) = <Cell id="cylinder_division" /> см³</p>
      </Section>

      <Section title="Експеримент">
        <FloatBench />
        <p>1. Запишіть об’єм води V₀ без пробірки.</p>
        <p>2. Дослід 1: опустіть повну пробірку у воду, запишіть V. Об’єм пробірки V<sub>п</sub> = V − V₀. Витягніть її та зважте.</p>
        <p>3. Дослід 2: відсипайте пісок, доки пробірка не плаватиме всередині води. Зважте її.</p>
        <p>4. Дослід 3: відсипте ще піску, щоб пробірка плавала на поверхні. Зважте її.</p>
        <p><strong>Зверніть увагу:</strong> об’єм пробірки не змінюється. Коли вона плаває на поверхні, під водою лише її частина, тому V<sub>п</sub> беріть із досліду 1.</p>
        <LabTable>
          <thead>
            <tr>{HEAD.map((h, i) => <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>)}</tr>
          </thead>
          <tbody>
            {[1, 2, 3].map((n) => (
              <tr key={n}>
                <Td>{n}</Td>
                {n === 1 && <Td rowSpan={3}><Cell id="V0" /></Td>}
                {["V", "Vp", "m", "rho_p"].map((p) => <Td key={p}><Cell id={`${p}${n}`} /></Td>)}
                {n === 1 && <Td rowSpan={3}><Cell id="rho_r" /></Td>}
                {["compare", "phenomenon"].map((p) => <Td key={p}><Cell id={`${p}${n}`} /></Td>)}
              </tr>
            ))}
          </tbody>
        </LabTable>
        <Hint title="Як вимірювати">
          <p>Рівень води читайте в лупі напроти червоної лінії. Масу показують терези.</p>
        </Hint>
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>Накресліть на аркуші сили, що діють на пробірку в кожному досліді, та опишіть їх:</p>
        <Answer id="v_force_diagrams" rows={5} />
        <Formula math="\rho_{\text{п}} = \dfrac{m}{V_{\text{п}}}" />
        <Answer id="calc_1" rows={3} />
        <Hint title="Сили, що діють на пробірку">
          <p>Сила тяжіння напрямлена вниз, архімедова сила — вгору. Порівняйте густину пробірки з густиною води.</p>
        </Hint>
      </Section>

      <Section title="Висновок">
        <p>За якої умови тіло тоне, плаває всередині рідини та на її поверхні?</p>
        <Answer id="v_conclusion" rows={6} />
        <Hint title="Про що написати у висновку">
          <p>Назвіть умови, отримані значення густини з одиницями та причину похибки.</p>
        </Hint>
      </Section>

      <Section title="Творче завдання">
        <p>Запропонуйте два способи визначення середньої густини яйця та запишіть план кожного досліду.</p>
        <Answer id="v_creative_1" rows={4} />
        <Answer id="v_creative_2" rows={4} />
      </Section>
    </LabForm>
  );
}

const lab: LabDefinition = {
  slug: "floating-conditions-model",
  grade: 7,
  badge: "10.4",
  number: "№ 10",
  title: "Перевірка умов плавання тіла",
  variant: "Симуляція (модель)",
  goal: "дослідним шляхом перевірити, за якої умови тіло тоне, плаває всередині рідини та на її поверхні.",
  equipment: "комп'ютер або смартфон з браузером (модель «Пробірка з піском у мензурці»).",
  sheetName: "Умови плавання тіл (модель)",
  meta: {
    title: "Умови плавання тіла (модель) — лабораторна робота №10",
    description: "Змінюйте кількість піску в пробірці та перевіряйте умови плавання на моделі.",
  },
  Content,
};

export default lab;
