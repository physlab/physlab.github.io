import { TransformerBlank } from "@/components/lab/nush/grade12";
import { Simulation } from "@/components/lab/lab-shell";
import { phetUrl } from "@/components/lab/nush/kit";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";

const SIMULATION_URL = phetUrl("faradays-electromagnetic-lab", "4");

/* НУШ 12 клас, № 3 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["12.3"]} variant="simulation" media={<Simulation src={SIMULATION_URL} title="PhET: Faraday’s Electromagnetic Lab" />} />;
  return <TransformerBlank variant="phet" sheetName="Трансформатор (PhET)" media={<Simulation src={SIMULATION_URL} title="PhET: Faraday’s Electromagnetic Lab" />} />;
}

const lab: LabDefinition = {
  slug: "nush-transformer-phet",
  grade: 11,
  nush: "12.3",
  badge: "3.2",
  number: "№ 3",
  title: "Вивчення передачі енергії за допомогою трансформатора",
  variant: "Симуляція PhET",
  goal: "визначити коефіцієнт трансформації та ККД трансформатора.",
  equipment: "комп’ютер або смартфон з доступом до інтернету (симуляція PhET «Faraday’s Electromagnetic Lab»), калькулятор",
  sheetName: "Трансформатор (PhET)",
  meta: {
    title: "Вивчення передачі енергії за допомогою трансформатора (PhET) — лабораторна робота № 3, 12 клас (НУШ)",
    description: "Визначити коефіцієнт трансформації та ККД трансформатора.",
  },
  Content,
};

export default lab;
