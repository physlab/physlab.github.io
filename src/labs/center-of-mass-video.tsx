import { CenterOfMassBlank } from "@/components/lab/g10/center-of-mass";
import { Simulation } from "@/components/lab/lab-shell";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";

const EXPERIMENT_VIDEO = "https://www.youtube.com/embed/0od8sxLmG24";

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[4]} variant="video" media={<Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />} />;
  return <CenterOfMassBlank variant="video" sheetName="Центр мас плоскої фігури (відео)" media={<Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />} />;
}

const lab: LabDefinition = {
  slug: "center-of-mass-video",
  grade: 10,
  badge: "4.2",
  number: "№ 4",
  title: "Визначення центра мас плоскої фігури",
  variant: "За відео",
  goal: "ознайомитися з методами визначення центра мас (центра тяжіння); визначити центр мас пластини двома методами: експериментальним і геометричним.",
  equipment: "відео досліду, лінійка, олівець",
  sheetName: "Центр мас плоскої фігури (відео)",
  meta: {
    title: "Визначення центра мас плоскої фігури (відео) — лабораторна робота № 4, 10 клас",
    description: "Визначте центр мас картонної трапеції експериментальним і геометричним методами.",
  },
  Content,
};

export default lab;
