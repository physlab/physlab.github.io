import { PendulumBlank } from "@/components/lab/g10/pendulum";
import { Simulation } from "@/components/lab/lab-shell";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";

const SIMULATION_URL = "https://phet.colorado.edu/sims/html/pendulum-lab/latest/pendulum-lab_uk.html";

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[5]} variant="simulation" media={<Simulation src={SIMULATION_URL} title="PhET: Pendulum Lab" />} />;
  return <PendulumBlank variant="phet" sheetName="Дослідження коливань нитяного маятника (PhET)" media={<Simulation src={SIMULATION_URL} title="PhET: Pendulum Lab" />} />;
}

const lab: LabDefinition = {
  slug: "pendulum-phet",
  grade: 10,
  badge: "5.3",
  number: "№ 5",
  title: "Дослідження коливань нитяного маятника, вимірювання прискорення вільного падіння",
  variant: "Симуляція PhET",
  goal: "виготовити нитяний маятник, визначити за його допомогою прискорення вільного падіння; переконатися в справедливості формули Гюйґенса.",
  equipment: "комп’ютер або смартфон з доступом до інтернету (симуляція PhET «Лабораторія маятника»)",
  sheetName: "Дослідження коливань нитяного маятника (PhET)",
  meta: {
    title: "Дослідження коливань нитяного маятника, вимірювання прискорення вільного падіння (PhET) — лабораторна робота № 5, 10 клас",
    description: "Визначте прискорення вільного падіння за допомогою нитяного маятника й перевірте формулу Гюйґенса.",
  },
  Content,
};

export default lab;
