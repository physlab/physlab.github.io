import { PolarizationBlank, PolarizationBench } from "@/components/lab/nush/grade12";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 12 клас, № 10 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["12.10"]} variant="model" media={<PolarizationBench />} />;
  return <PolarizationBlank variant="model" sheetName="Поляризація світла (модель)" media={<PolarizationBench />} />;
}

const lab: LabDefinition = {
  slug: "nush-polarization-model",
  grade: 11,
  graph: true,
  nush: "12.10",
  badge: "10.2",
  number: "№ 10",
  title: "Вивчення явища поляризації світла",
  variant: "Симуляція (модель)",
  goal: "спостерігати поляризацію світла, перевірити закон Малюса.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Поляризатор, аналізатор і люксметр»), калькулятор",
  sheetName: "Поляризація світла (модель)",
  meta: {
    title: "Вивчення явища поляризації світла (модель) — лабораторна робота № 10, 12 клас (НУШ)",
    description: "Спостерігати поляризацію світла, перевірити закон Малюса.",
  },
  Content,
};

export default lab;
