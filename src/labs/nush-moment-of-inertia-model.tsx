import { InertiaBlank, InertiaBench } from "@/components/lab/nush/inertia";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 10 клас, № 13 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["10.13"]} variant="model" media={<InertiaBench />} />;
  return <InertiaBlank variant="model" sheetName="Момент інерції (модель)" media={<InertiaBench />} />;
}

const lab: LabDefinition = {
  slug: "nush-moment-of-inertia-model",
  grade: 10,
  nush: "10.13",
  badge: "13.2",
  number: "№ 13",
  title: "Вимірювання моменту інерції тіла обертання",
  variant: "Симуляція (модель)",
  goal: "виміряти момент інерції тіла обертання динамічним методом і порівняти з теоретичним значенням.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Диск на осі з тягарцем»), калькулятор",
  sheetName: "Момент інерції (модель)",
  meta: {
    title: "Вимірювання моменту інерції тіла обертання (модель) — лабораторна робота № 13, 10 клас (НУШ)",
    description: "Виміряти момент інерції тіла обертання динамічним методом і порівняти з теоретичним значенням.",
  },
  Content,
};

export default lab;
