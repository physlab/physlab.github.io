import { CollisionsBlank, CollisionsBench } from "@/components/lab/nush/collisions";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 10 клас, № 14 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["10.14"]} variant="model" media={<CollisionsBench />} />;
  return <CollisionsBlank variant="model" sheetName="Зіткнення (модель)" media={<CollisionsBench />} />;
}

const lab: LabDefinition = {
  slug: "nush-collisions-model",
  grade: 10,
  nush: "10.14",
  badge: "14.3",
  number: "№ 14",
  title: "Дослідження пружних і непружних зіткнень",
  variant: "Симуляція (модель)",
  goal: "перевірити закон збереження імпульсу та дослідити зміну кінетичної енергії під час пружних і непружних зіткнень.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Візки на доріжці»), калькулятор",
  sheetName: "Зіткнення (модель)",
  meta: {
    title: "Дослідження пружних і непружних зіткнень (модель) — лабораторна робота № 14, 10 клас (НУШ)",
    description: "Перевірити закон збереження імпульсу та дослідити зміну кінетичної енергії під час пружних і непружних зіткнень.",
  },
  Content,
};

export default lab;
