import { CapacitorBlank } from "@/components/lab/nush/electric11";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 11 клас, № 8 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.8"]} variant="instruments" />;
  return <CapacitorBlank variant="instruments" sheetName="Електроємність" />;
}

const lab: LabDefinition = {
  slug: "nush-capacitance",
  grade: 11,
  nush: "11.8",
  badge: "8.1",
  number: "№ 8",
  title: "Вимірювання електроємності конденсатора",
  goal: "виміряти електроємність конденсаторів і перевірити формули для їх паралельного й послідовного з’єднань.",
  equipment: "джерело постійного струму (4,5–9 В), два електролітичні конденсатори (47–1000 мкФ), резистор 100 кОм, вольтметр (мультиметр), перемикач, з’єднувальні проводи, секундомір",
  sheetName: "Електроємність",
  meta: {
    title: "Вимірювання електроємності конденсатора — лабораторна робота № 8, 11 клас (НУШ)",
    description: "Виміряти електроємність конденсаторів і перевірити формули для їх паралельного й послідовного з’єднань.",
  },
  Content,
};

export default lab;
