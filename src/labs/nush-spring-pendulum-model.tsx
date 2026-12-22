import { SpringPendulumBlank, SpringBench } from "@/components/lab/nush/pendulums";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 11 клас, № 2 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.2"]} variant="model" media={<SpringBench />} />;
  return <SpringPendulumBlank variant="model" sheetName="Пружинний маятник (модель)" media={<SpringBench />} />;
}

const lab: LabDefinition = {
  slug: "nush-spring-pendulum-model",
  grade: 11,
  graph: true,
  nush: "11.2",
  badge: "2.3",
  number: "№ 2",
  title: "Дослідження коливань пружинного маятника",
  variant: "Симуляція (модель)",
  goal: "дослідити залежність періоду коливань пружинного маятника від маси тягарця, визначити жорсткість пружини.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Пружинний маятник»), калькулятор",
  sheetName: "Пружинний маятник (модель)",
  meta: {
    title: "Дослідження коливань пружинного маятника (модель) — лабораторна робота № 2, 11 клас (НУШ)",
    description: "Дослідити залежність періоду коливань пружинного маятника від маси тягарця, визначити жорсткість пружини.",
  },
  Content,
};

export default lab;
