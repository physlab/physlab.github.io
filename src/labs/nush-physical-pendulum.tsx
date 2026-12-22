import { PhysicalPendulumBlank } from "@/components/lab/nush/pendulums";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 11 клас, № 3 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.3"]} variant="instruments" />;
  return <PhysicalPendulumBlank variant="instruments" sheetName="Фізичний маятник" />;
}

const lab: LabDefinition = {
  slug: "nush-physical-pendulum",
  grade: 11,
  graph: true,
  nush: "11.3",
  badge: "3.1",
  number: "№ 3",
  title: "Дослідження коливань фізичного маятника",
  goal: "дослідити залежність періоду коливань фізичного маятника від положення осі обертання, перевірити формулу періоду.",
  equipment: "однорідний стрижень (лінійка) з отворами, штатив з горизонтальною віссю (цвях, спиця), вимірювальна стрічка, секундомір",
  sheetName: "Фізичний маятник",
  meta: {
    title: "Дослідження коливань фізичного маятника — лабораторна робота № 3, 11 клас (НУШ)",
    description: "Дослідити залежність періоду коливань фізичного маятника від положення осі обертання, перевірити формулу періоду.",
  },
  Content,
};

export default lab;
