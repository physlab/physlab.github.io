import { AcCircuitBlank } from "@/components/lab/nush/grade12";
import { Simulation } from "@/components/lab/lab-shell";
import { phetUrl } from "@/components/lab/nush/kit";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";

const SIMULATION_URL = phetUrl("circuit-construction-kit-ac");

/* НУШ 12 клас, № 1 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["12.1"]} variant="simulation" media={<Simulation src={SIMULATION_URL} title="PhET: Circuit Construction Kit: AC" />} />;
  return <AcCircuitBlank variant="phet" sheetName="Коло змінного струму (PhET)" media={<Simulation src={SIMULATION_URL} title="PhET: Circuit Construction Kit: AC" />} />;
}

const lab: LabDefinition = {
  slug: "nush-ac-circuit-phet",
  grade: 11,
  nush: "12.1",
  badge: "1.2",
  number: "№ 1",
  title: "Дослідження електричного кола змінного струму",
  variant: "Симуляція PhET",
  goal: "виміряти активний, індуктивний і ємнісний опори, перевірити закон Ома для кола змінного струму.",
  equipment: "комп’ютер або смартфон з доступом до інтернету (симуляція PhET «Circuit Construction Kit: AC»), калькулятор",
  sheetName: "Коло змінного струму (PhET)",
  meta: {
    title: "Дослідження електричного кола змінного струму (PhET) — лабораторна робота № 1, 12 клас (НУШ)",
    description: "Виміряти активний, індуктивний і ємнісний опори, перевірити закон Ома для кола змінного струму.",
  },
  Content,
};

export default lab;
