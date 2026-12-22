import { WheatstoneBlank } from "@/components/lab/nush/electric11";
import { Simulation } from "@/components/lab/lab-shell";
import { phetUrl } from "@/components/lab/nush/kit";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";

const SIMULATION_URL = phetUrl("circuit-construction-kit-dc");

/* НУШ 11 клас, № 10 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.10"]} variant="simulation" media={<Simulation src={SIMULATION_URL} title="PhET: Circuit Construction Kit: DC" />} />;
  return <WheatstoneBlank variant="phet" sheetName="Місток Уітстона (PhET)" media={<Simulation src={SIMULATION_URL} title="PhET: Circuit Construction Kit: DC" />} />;
}

const lab: LabDefinition = {
  slug: "nush-wheatstone-bridge-phet",
  grade: 11,
  nush: "11.10",
  badge: "10.2",
  number: "№ 10",
  title: "Вимірювання електричного опору за допомогою містка Уітстона",
  variant: "Симуляція PhET",
  goal: "виміряти опір резисторів методом містка Уітстона, перевірити закони послідовного і паралельного з’єднань.",
  equipment: "комп’ютер або смартфон з доступом до інтернету (симуляція PhET «Circuit Construction Kit: DC»), калькулятор",
  sheetName: "Місток Уітстона (PhET)",
  meta: {
    title: "Вимірювання електричного опору за допомогою містка Уітстона (PhET) — лабораторна робота № 10, 11 клас (НУШ)",
    description: "Виміряти опір резисторів методом містка Уітстона, перевірити закони послідовного і паралельного з’єднань.",
  },
  Content,
};

export default lab;
