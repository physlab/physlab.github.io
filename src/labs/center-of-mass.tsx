import { CenterOfMassBlank } from "@/components/lab/g10/center-of-mass";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";


function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[4]} variant="instruments" />;
  return <CenterOfMassBlank variant="instruments" sheetName="Центр мас плоскої фігури"  />;
}

const lab: LabDefinition = {
  slug: "center-of-mass",
  grade: 10,
  badge: "4.1",
  number: "№ 4",
  title: "Визначення центра мас плоскої фігури",
  goal: "ознайомитися з методами визначення центра мас (центра тяжіння); визначити центр мас пластини двома методами: експериментальним і геометричним.",
  equipment: "штатив із муфтою та лапкою, картон, ножиці, тонкий цвях, шило, гайка (або інший невеликий вантаж), нитка завдовжки 30–40 см, лінійка.",
  sheetName: "Центр мас плоскої фігури",
  meta: {
    title: "Визначення центра мас плоскої фігури — лабораторна робота № 4, 10 клас",
    description: "Визначте центр мас картонної трапеції експериментальним і геометричним методами.",
  },
  Content,
};

export default lab;
