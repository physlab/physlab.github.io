import { SpringPendulumBlank } from "@/components/lab/nush/pendulums";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 11 клас, № 2 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.2"]} variant="instruments" />;
  return <SpringPendulumBlank variant="instruments" sheetName="Пружинний маятник" />;
}

const lab: LabDefinition = {
  slug: "nush-spring-pendulum",
  grade: 11,
  graph: true,
  nush: "11.2",
  badge: "2.1",
  number: "№ 2",
  title: "Дослідження коливань пружинного маятника",
  goal: "дослідити залежність періоду коливань пружинного маятника від маси тягарця, визначити жорсткість пружини.",
  equipment: "штатив, пружина, набір тягарців по 100 г, лінійка, секундомір",
  sheetName: "Пружинний маятник",
  meta: {
    title: "Дослідження коливань пружинного маятника — лабораторна робота № 2, 11 клас (НУШ)",
    description: "Дослідити залежність періоду коливань пружинного маятника від маси тягарця, визначити жорсткість пружини.",
  },
  Content,
};

export default lab;
