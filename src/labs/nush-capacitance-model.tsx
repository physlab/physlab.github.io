import { CapacitorBlank, CapacitorBench } from "@/components/lab/nush/electric11";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 11 клас, № 8 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.8"]} variant="model" media={<CapacitorBench />} />;
  return <CapacitorBlank variant="model" sheetName="Електроємність (модель)" media={<CapacitorBench />} />;
}

const lab: LabDefinition = {
  slug: "nush-capacitance-model",
  grade: 11,
  nush: "11.8",
  badge: "8.3",
  number: "№ 8",
  title: "Вимірювання електроємності конденсатора",
  variant: "Симуляція (модель)",
  goal: "виміряти електроємність конденсаторів і перевірити формули для їх паралельного й послідовного з’єднань.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Розряджання конденсатора»), калькулятор",
  sheetName: "Електроємність (модель)",
  meta: {
    title: "Вимірювання електроємності конденсатора (модель) — лабораторна робота № 8, 11 клас (НУШ)",
    description: "Виміряти електроємність конденсаторів і перевірити формули для їх паралельного й послідовного з’єднань.",
  },
  Content,
};

export default lab;
