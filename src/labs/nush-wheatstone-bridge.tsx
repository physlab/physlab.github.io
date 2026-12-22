import { WheatstoneBlank } from "@/components/lab/nush/electric11";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 11 клас, № 10 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.10"]} variant="instruments" />;
  return <WheatstoneBlank variant="instruments" sheetName="Місток Уітстона" />;
}

const lab: LabDefinition = {
  slug: "nush-wheatstone-bridge",
  grade: 11,
  nush: "11.10",
  badge: "10.1",
  number: "№ 10",
  title: "Вимірювання електричного опору за допомогою містка Уітстона",
  goal: "виміряти опір резисторів методом містка Уітстона, перевірити закони послідовного і паралельного з’єднань.",
  equipment: "реохорд (дріт завдовжки 1 м на лінійці з повзунком), гальванометр, магазин опорів (відомий опір), два резистори невідомого опору, джерело струму, ключ, з’єднувальні проводи",
  sheetName: "Місток Уітстона",
  meta: {
    title: "Вимірювання електричного опору за допомогою містка Уітстона — лабораторна робота № 10, 11 клас (НУШ)",
    description: "Виміряти опір резисторів методом містка Уітстона, перевірити закони послідовного і паралельного з’єднань.",
  },
  Content,
};

export default lab;
