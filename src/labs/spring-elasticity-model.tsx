import { LabForm, StudentBlock, Answer, Cell, HeaderCell, LabTable, Td } from "@/components/lab/lab-form";
import { Figure, Section } from "@/components/lab/lab-shell";
import { Formula } from "@/components/formula";
import { Hint } from "@/components/lab/hint";
import { useOopLevel } from "@/components/lab/oop-context";
import { CordBench } from "@/components/lab/cord-bench";
import { OopSpringElasticity } from "@/components/lab/oop-spring-elasticity";
import { OOP_GRADING_SPRING } from "./grading";
import undeformedScheme from "@/assets/spring-elasticity-undeformed.png";
import deformedScheme from "@/assets/spring-elasticity-deformed.png";
import type { LabDefinition } from "./types";

const HEAD = ["№ досліду", "m, г", "F, Н", "l, см", "x, м", "F/x, Н/м", "Деформація пружна? (так/ні)"];
const CREATIVE = [
  { id: "long", name: "Удвічі довший" },
  { id: "thick", name: "Удвічі більший переріз" },
];

function Content() {
  const oop = useOopLevel();
  if (oop) return <OopSpringElasticity />;
  return (
    <LabForm sheetName="Пружні властивості шнура (модель)" oopGrading={OOP_GRADING_SPRING}>
      <StudentBlock />

      <Section title="Теоретичні відомості">
        <p><strong>Деформація</strong> — зміна форми або розмірів тіла. Пружна деформація зникає після припинення дії сили, пластична залишається.</p>
        <p>Під час пружної деформації виникає сила пружності. Для розтягу виконується закон Гука, де x — видовження, k — жорсткість:</p>
        <Formula math="F_{\text{пруж}} = kx, \qquad k = \dfrac{F_{\text{пруж}}}{x}" />
        <Figure src={undeformedScheme} alt="Рис. 1. Недеформований шнур на штативі, довжина l0" className="mx-auto w-full max-w-xs" />
        <Figure src={deformedScheme} alt="Рис. 2. Шнур із тягарцем, довжина l" className="mx-auto w-full max-w-xs" />
      </Section>

      <Section title="Підготовка до експерименту">
        <p>1) Що таке деформація? Які існують види деформації?</p>
        <Answer id="v_deformation_def" rows={4} />
        <p>2) Які деформації називають пружними? пластичними?</p>
        <Answer id="v_elastic_plastic_def" rows={4} />
        <p>3) За якою формулою розраховують силу пружності?</p>
        <Answer id="v_elastic_force_formula" rows={3} />
        <p>Ціна поділки лінійки моделі (у лупі) = <Cell id="ruler_division" /> см</p>
        <p>Керування моделлю: кнопками додавайте та знімайте тягарці (100 г ≈ 1 Н). Зчитуйте довжину в лупі, коли шнур заспокоїться.</p>
      </Section>

      <Section title="Експеримент">
        <CordBench />
        <p>1. Без тягарців виміряйте l₀ і натисніть «Позначити l₀».</p>
        <p>l<sub>0</sub> = <Cell id="l0" /> см</p>
        <p>2. Підвісьте 1 тягарець, дочекайтеся спокою, виміряйте l.</p>
        <p>3. Зніміть тягарці й перевірте, чи повернувся вузлик на позначку.</p>
        <p>4. Повторіть для 2, 3 і 4 тягарців.</p>
        <LabTable>
          <thead>
            <tr>{HEAD.map((h, i) => <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>)}</tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4].map((n) => (
              <tr key={n}>
                <Td>{n}</Td><Td>{n * 100}</Td><Td>{n}</Td>
                {["l", "x", "ratio", "elastic"].map((p) => <Td key={p}><Cell id={`${p}${n}`} /></Td>)}
              </tr>
            ))}
          </tbody>
        </LabTable>
        <Hint title="Як виміряти видовження">
          <p>Видовження — це різниця довжин навантаженого й ненавантаженого шнура: x = l − l₀.</p>
        </Hint>
      </Section>

      <Section title="Дослідницьке завдання">
        <p>Підвісьте 6 тягарців, потім зніміть усі й виміряйте довжину шнура.</p>
        <p>l<sub>після</sub> = <Cell id="l_after" /> см; залишкове видовження = <Cell id="r_plastic" /> см</p>
        <p>Якою стала деформація? Чому? Після цього натисніть «Новий шнур».</p>
        <Answer id="v_plastic" rows={3} />
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>Для кожного досліду обчисліть видовження в метрах і відношення сили до видовження:</p>
        <Formula math="x = l - l_0, \qquad k = \dfrac{F_{\text{пруж}}}{x}" />
        <Answer id="calc_1" rows={3} />
        <Hint title="Як обчислити жорсткість">
          <p>Переведіть сантиметри в метри (поділіть на 100), потім поділіть силу на видовження.</p>
        </Hint>
      </Section>

      <Section title="Висновок">
        <p>1) Чи впливає навантаження на те, якою буде деформація (пружною або пластичною)?</p>
        <Answer id="v1" rows={4} />
        <p>2) Чи залежить жорсткість шнура від його видовження в межах пружності?</p>
        <Answer id="v2" rows={4} />
        <Hint title="Про що написати у висновку">
          <p>Дайте відповідь на мету роботи, назвіть отриману жорсткість з одиницями та причину похибки.</p>
        </Hint>
      </Section>

      <Section title="Творче завдання">
        <p>Спочатку спрогнозуйте: як зміниться жорсткість удвічі довшого шнура? шнура з удвічі більшим перерізом?</p>
        <Answer id="v_creative_prediction" rows={4} />
        <p>Перевірте прогноз на моделі (оберіть шнур під нею).</p>
        <LabTable>
          <thead>
            <tr>{["Шнур", "F, Н", "x, м", "k, Н/м"].map((h, i) => <HeaderCell key={h} id={`cr_h${i + 1}`} text={h}>{h}</HeaderCell>)}</tr>
          </thead>
          <tbody>
            {CREATIVE.map((c) => (
              <tr key={c.id}>
                <Td>{c.name}</Td>
                {["F", "x", "k"].map((p) => <Td key={p}><Cell id={`cr_${p}_${c.id}`} /></Td>)}
              </tr>
            ))}
          </tbody>
        </LabTable>
        <Answer id="v_creative_verification" rows={3} />
      </Section>
    </LabForm>
  );
}

const lab: LabDefinition = {
  slug: "spring-elasticity-model",
  grade: 7,
  badge: "6.4",
  number: "№ 6",
  title: "Дослідження пружних властивостей тіл",
  variant: "Симуляція (модель)",
  goal: "дослідити пружні властивості гумового шнура під час деформації розтягнення",
  equipment: "комп'ютер або смартфон з браузером (модель «Гумовий шнур на штативі»)",
  sheetName: "Пружні властивості шнура (модель)",
  meta: {
    title: "Пружні властивості тіл (модель) — лабораторна робота №6",
    description: "Досліджуйте пружну й пластичну деформацію гумового шнура на інтерактивній моделі.",
  },
  Content,
};

export default lab;
