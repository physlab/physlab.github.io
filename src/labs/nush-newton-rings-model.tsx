import { NewtonRingsBlank, NewtonRingsBench } from "@/components/lab/nush/grade12";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 12 клас, № 9 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["12.9"]} variant="model" media={<NewtonRingsBench />} />;
  return <NewtonRingsBlank variant="model" sheetName="Кільця Ньютона (модель)" media={<NewtonRingsBench />} />;
}

const lab: LabDefinition = {
  slug: "nush-newton-rings-model",
  grade: 11,
  graph: true,
  nush: "12.9",
  badge: "9.2",
  number: "№ 9",
  title: "Дослідження кілець Ньютона",
  variant: "Симуляція (модель)",
  goal: "спостерігати кільця Ньютона, визначити радіус кривизни лінзи та довжину світлової хвилі.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Кільця Ньютона під мікроскопом»), калькулятор",
  sheetName: "Кільця Ньютона (модель)",
  meta: {
    title: "Дослідження кілець Ньютона (модель) — лабораторна робота № 9, 12 клас (НУШ)",
    description: "Спостерігати кільця Ньютона, визначити радіус кривизни лінзи та довжину світлової хвилі.",
  },
  Content,
};

export default lab;
