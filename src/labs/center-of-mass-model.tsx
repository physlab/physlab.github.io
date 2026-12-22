import { CenterOfMassBlank } from "@/components/lab/g10/center-of-mass";
import { CenterOfMassBench } from "@/components/lab/g10/center-of-mass-bench";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";


function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[4]} variant="model" media={<CenterOfMassBench />} />;
  return <CenterOfMassBlank variant="model" sheetName="Центр мас плоскої фігури (модель)" media={<CenterOfMassBench />} />;
}

const lab: LabDefinition = {
  slug: "center-of-mass-model",
  grade: 10,
  badge: "4.3",
  number: "№ 4",
  title: "Визначення центра мас плоскої фігури",
  variant: "Симуляція (модель)",
  goal: "ознайомитися з методами визначення центра мас (центра тяжіння); визначити центр мас пластини двома методами: експериментальним і геометричним.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Центр мас плоскої фігури»)",
  sheetName: "Центр мас плоскої фігури (модель)",
  meta: {
    title: "Визначення центра мас плоскої фігури (модель) — лабораторна робота № 4, 10 клас",
    description: "Визначте центр мас картонної трапеції експериментальним і геометричним методами.",
  },
  Content,
};

export default lab;
