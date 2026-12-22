import { InertiaBlank } from "@/components/lab/nush/inertia";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 10 клас, № 13 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["10.13"]} variant="instruments" />;
  return <InertiaBlank variant="instruments" sheetName="Момент інерції" />;
}

const lab: LabDefinition = {
  slug: "nush-moment-of-inertia",
  grade: 10,
  nush: "10.13",
  badge: "13.1",
  number: "№ 13",
  title: "Вимірювання моменту інерції тіла обертання",
  goal: "виміряти момент інерції тіла обертання динамічним методом і порівняти з теоретичним значенням.",
  equipment: "тіло обертання (диск) на осі з малим тертям, нитка, набір тягарців, штатив, вимірювальна стрічка, секундомір, терези, штангенциркуль",
  sheetName: "Момент інерції",
  meta: {
    title: "Вимірювання моменту інерції тіла обертання — лабораторна робота № 13, 10 клас (НУШ)",
    description: "Виміряти момент інерції тіла обертання динамічним методом і порівняти з теоретичним значенням.",
  },
  Content,
};

export default lab;
