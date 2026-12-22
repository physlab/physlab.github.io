import { ResonanceBlank } from "@/components/lab/nush/waves";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 11 клас, № 5 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.5"]} variant="instruments" />;
  return <ResonanceBlank variant="instruments" sheetName="Резонанс" />;
}

const lab: LabDefinition = {
  slug: "nush-resonance",
  grade: 11,
  graph: true,
  nush: "11.5",
  badge: "5.1",
  number: "№ 5",
  title: "Вивчення явища резонансу",
  goal: "дослідити залежність амплітуди вимушених коливань від частоти зовнішньої сили, визначити резонансну частоту.",
  equipment: "пружинний маятник, збудник коливань (двигун з ексцентриком і регулятором частоти або генератор із вібратором), лінійка, секундомір, посудина з водою (для збільшення затухання)",
  sheetName: "Резонанс",
  meta: {
    title: "Вивчення явища резонансу — лабораторна робота № 5, 11 клас (НУШ)",
    description: "Дослідити залежність амплітуди вимушених коливань від частоти зовнішньої сили, визначити резонансну частоту.",
  },
  Content,
};

export default lab;
