import { NewtonRingsBlank } from "@/components/lab/nush/grade12";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 12 клас, № 9 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["12.9"]} variant="instruments" />;
  return <NewtonRingsBlank variant="instruments" sheetName="Кільця Ньютона" />;
}

const lab: LabDefinition = {
  slug: "nush-newton-rings",
  grade: 11,
  graph: true,
  nush: "12.9",
  badge: "9.1",
  number: "№ 9",
  title: "Дослідження кілець Ньютона",
  goal: "спостерігати кільця Ньютона, визначити радіус кривизни лінзи та довжину світлової хвилі.",
  equipment: "прилад «Кільця Ньютона» (плоскоопукла лінза на плоскій пластинці), джерело світла, світлофільтри, мікроскоп або лупа з окулярною шкалою",
  sheetName: "Кільця Ньютона",
  meta: {
    title: "Дослідження кілець Ньютона — лабораторна робота № 9, 12 клас (НУШ)",
    description: "Спостерігати кільця Ньютона, визначити радіус кривизни лінзи та довжину світлової хвилі.",
  },
  Content,
};

export default lab;
