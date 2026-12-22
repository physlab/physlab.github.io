import { SpringPendulumBlank } from "@/components/lab/nush/pendulums";
import { Simulation } from "@/components/lab/lab-shell";
import { phetUrl } from "@/components/lab/nush/kit";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";

const SIMULATION_URL = phetUrl("masses-and-springs");

/* НУШ 11 клас, № 2 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.2"]} variant="simulation" media={<Simulation src={SIMULATION_URL} title="PhET: Masses and Springs" />} />;
  return <SpringPendulumBlank variant="phet" sheetName="Пружинний маятник (PhET)" media={<Simulation src={SIMULATION_URL} title="PhET: Masses and Springs" />} />;
}

const lab: LabDefinition = {
  slug: "nush-spring-pendulum-phet",
  grade: 11,
  graph: true,
  nush: "11.2",
  badge: "2.2",
  number: "№ 2",
  title: "Дослідження коливань пружинного маятника",
  variant: "Симуляція PhET",
  goal: "дослідити залежність періоду коливань пружинного маятника від маси тягарця, визначити жорсткість пружини.",
  equipment: "комп’ютер або смартфон з доступом до інтернету (симуляція PhET «Masses and Springs»), калькулятор",
  sheetName: "Пружинний маятник (PhET)",
  meta: {
    title: "Дослідження коливань пружинного маятника (PhET) — лабораторна робота № 2, 11 клас (НУШ)",
    description: "Дослідити залежність періоду коливань пружинного маятника від маси тягарця, визначити жорсткість пружини.",
  },
  Content,
};

export default lab;
