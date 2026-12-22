import { CollisionsBlank } from "@/components/lab/nush/collisions";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 10 клас, № 14 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["10.14"]} variant="instruments" />;
  return <CollisionsBlank variant="instruments" sheetName="Зіткнення" />;
}

const lab: LabDefinition = {
  slug: "nush-collisions",
  grade: 10,
  nush: "10.14",
  badge: "14.1",
  number: "№ 14",
  title: "Дослідження пружних і непружних зіткнень",
  goal: "перевірити закон збереження імпульсу та дослідити зміну кінетичної енергії під час пружних і непружних зіткнень.",
  equipment: "горизонтальна доріжка, два візки з пружинними буферами і липучкою, прапорці, оптичні датчики з електронним секундоміром, терези, набір тягарців",
  sheetName: "Зіткнення",
  meta: {
    title: "Дослідження пружних і непружних зіткнень — лабораторна робота № 14, 10 клас (НУШ)",
    description: "Перевірити закон збереження імпульсу та дослідити зміну кінетичної енергії під час пружних і непружних зіткнень.",
  },
  Content,
};

export default lab;
