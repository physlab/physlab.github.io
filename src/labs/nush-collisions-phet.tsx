import { CollisionsBlank } from "@/components/lab/nush/collisions";
import { Simulation } from "@/components/lab/lab-shell";
import { phetUrl } from "@/components/lab/nush/kit";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";

const SIMULATION_URL = phetUrl("collision-lab");

/* НУШ 10 клас, № 14 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["10.14"]} variant="simulation" media={<Simulation src={SIMULATION_URL} title="PhET: Collision Lab" />} />;
  return <CollisionsBlank variant="phet" sheetName="Зіткнення (PhET)" media={<Simulation src={SIMULATION_URL} title="PhET: Collision Lab" />} />;
}

const lab: LabDefinition = {
  slug: "nush-collisions-phet",
  grade: 10,
  nush: "10.14",
  badge: "14.2",
  number: "№ 14",
  title: "Дослідження пружних і непружних зіткнень",
  variant: "Симуляція PhET",
  goal: "перевірити закон збереження імпульсу та дослідити зміну кінетичної енергії під час пружних і непружних зіткнень.",
  equipment: "комп’ютер або смартфон з доступом до інтернету (симуляція PhET «Collision Lab»), калькулятор",
  sheetName: "Зіткнення (PhET)",
  meta: {
    title: "Дослідження пружних і непружних зіткнень (PhET) — лабораторна робота № 14, 10 клас (НУШ)",
    description: "Перевірити закон збереження імпульсу та дослідити зміну кінетичної енергії під час пружних і непружних зіткнень.",
  },
  Content,
};

export default lab;
