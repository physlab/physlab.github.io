import { PolarizationBlank } from "@/components/lab/nush/grade12";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 12 клас, № 10 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["12.10"]} variant="instruments" />;
  return <PolarizationBlank variant="instruments" sheetName="Поляризація світла" />;
}

const lab: LabDefinition = {
  slug: "nush-polarization",
  grade: 11,
  graph: true,
  nush: "12.10",
  badge: "10.1",
  number: "№ 10",
  title: "Вивчення явища поляризації світла",
  goal: "спостерігати поляризацію світла, перевірити закон Малюса.",
  equipment: "два поляроїди (поляризатор і аналізатор) у поворотних оправах з кутовою шкалою, джерело світла, люксметр (або смартфон із датчиком освітленості), оптична лава",
  sheetName: "Поляризація світла",
  meta: {
    title: "Вивчення явища поляризації світла — лабораторна робота № 10, 12 клас (НУШ)",
    description: "Спостерігати поляризацію світла, перевірити закон Малюса.",
  },
  Content,
};

export default lab;
