import { CapacitorBlank } from "@/components/lab/nush/electric11";
import { Simulation } from "@/components/lab/lab-shell";
import { phetUrl } from "@/components/lab/nush/kit";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";

const SIMULATION_URL = phetUrl("capacitor-lab-basics", "1");

/* НУШ 11 клас, № 8 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.8"]} variant="simulation" media={<Simulation src={SIMULATION_URL} title="PhET: Capacitor Lab: Basics" />} />;
  return <CapacitorBlank variant="phet" sheetName="Електроємність (PhET)" media={<Simulation src={SIMULATION_URL} title="PhET: Capacitor Lab: Basics" />} />;
}

const lab: LabDefinition = {
  slug: "nush-capacitance-phet",
  grade: 11,
  nush: "11.8",
  badge: "8.2",
  number: "№ 8",
  title: "Вимірювання електроємності конденсатора",
  variant: "Симуляція PhET",
  goal: "виміряти електроємність конденсаторів і перевірити формули для їх паралельного й послідовного з’єднань.",
  equipment: "комп’ютер або смартфон з доступом до інтернету (симуляція PhET «Capacitor Lab: Basics»), калькулятор",
  sheetName: "Електроємність (PhET)",
  meta: {
    title: "Вимірювання електроємності конденсатора (PhET) — лабораторна робота № 8, 11 клас (НУШ)",
    description: "Виміряти електроємність конденсаторів і перевірити формули для їх паралельного й послідовного з’єднань.",
  },
  Content,
};

export default lab;
