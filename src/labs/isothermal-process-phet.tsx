import { IsothermBlank } from "@/components/lab/g10/isotherm";
import { Simulation } from "@/components/lab/lab-shell";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";

const SIMULATION_URL = "https://phet.colorado.edu/sims/html/gas-properties/latest/gas-properties_uk.html";

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[6]} variant="simulation" media={<Simulation src={SIMULATION_URL} title="PhET: Gas Properties" />} />;
  return <IsothermBlank variant="phet" sheetName="Ізотермічний процес (PhET)" media={<Simulation src={SIMULATION_URL} title="PhET: Gas Properties" />} />;
}

const lab: LabDefinition = {
  slug: "isothermal-process-phet",
  grade: 10,
  badge: "6.3",
  number: "№ 6",
  title: "Дослідження ізотермічного процесу",
  variant: "Симуляція PhET",
  goal: "експериментально перевірити закон Бойля — Маріотта для кількох термодинамічних станів газу.",
  equipment: "комп’ютер або смартфон з доступом до інтернету (симуляція PhET «Властивості газу»)",
  sheetName: "Ізотермічний процес (PhET)",
  meta: {
    title: "Дослідження ізотермічного процесу (PhET) — лабораторна робота № 6, 10 клас",
    description: "Перевірте закон Бойля — Маріотта для кількох станів повітря в запаяній трубці.",
  },
  Content,
};

export default lab;
