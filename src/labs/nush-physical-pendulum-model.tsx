import { PhysicalPendulumBlank, PhysPendulumBench } from "@/components/lab/nush/pendulums";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 11 клас, № 3 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.3"]} variant="model" media={<PhysPendulumBench />} />;
  return <PhysicalPendulumBlank variant="model" sheetName="Фізичний маятник (модель)" media={<PhysPendulumBench />} />;
}

const lab: LabDefinition = {
  slug: "nush-physical-pendulum-model",
  grade: 11,
  graph: true,
  nush: "11.3",
  badge: "3.2",
  number: "№ 3",
  title: "Дослідження коливань фізичного маятника",
  variant: "Симуляція (модель)",
  goal: "дослідити залежність періоду коливань фізичного маятника від положення осі обертання, перевірити формулу періоду.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Фізичний маятник (стрижень)»), калькулятор",
  sheetName: "Фізичний маятник (модель)",
  meta: {
    title: "Дослідження коливань фізичного маятника (модель) — лабораторна робота № 3, 11 клас (НУШ)",
    description: "Дослідити залежність періоду коливань фізичного маятника від положення осі обертання, перевірити формулу періоду.",
  },
  Content,
};

export default lab;
