import { InterferenceBlank } from "@/components/lab/nush/grade12";
import { Simulation } from "@/components/lab/lab-shell";
import { phetUrl } from "@/components/lab/nush/kit";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";

const SIMULATION_URL = phetUrl("wave-interference", "3");

/* НУШ 12 клас, № 7 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["12.7"]} variant="simulation" media={<Simulation src={SIMULATION_URL} title="PhET: Wave Interference" />} />;
  return <InterferenceBlank variant="phet" sheetName="Інтерференція і дифракція (PhET)" media={<Simulation src={SIMULATION_URL} title="PhET: Wave Interference" />} />;
}

const lab: LabDefinition = {
  slug: "nush-interference-diffraction-phet",
  grade: 11,
  nush: "12.7",
  badge: "7.2",
  number: "№ 7",
  title: "Спостереження інтерференції та дифракції світла",
  variant: "Симуляція PhET",
  goal: "спостерігати інтерференцію і дифракцію світла, дослідити залежність інтерференційної картини від довжини хвилі та параметрів установки.",
  equipment: "комп’ютер або смартфон з доступом до інтернету (симуляція PhET «Wave Interference»), калькулятор",
  sheetName: "Інтерференція і дифракція (PhET)",
  meta: {
    title: "Спостереження інтерференції та дифракції світла (PhET) — лабораторна робота № 7, 12 клас (НУШ)",
    description: "Спостерігати інтерференцію і дифракцію світла, дослідити залежність інтерференційної картини від довжини хвилі та параметрів установки.",
  },
  Content,
};

export default lab;
