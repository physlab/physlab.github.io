import { SurfaceTensionBlank } from "@/components/lab/g10/surface-tension";
import { Simulation } from "@/components/lab/lab-shell";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";

const EXPERIMENT_VIDEO = "https://www.youtube.com/embed/9Y-I3JltQ4o";

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[8]} variant="video" media={<Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />} />;
  return <SurfaceTensionBlank variant="video" sheetName="Поверхневий натяг (відео)" media={<Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />} />;
}

const lab: LabDefinition = {
  slug: "surface-tension-video",
  grade: 10,
  badge: "8.2",
  number: "№ 8",
  title: "Вимірювання поверхневого натягу рідини",
  variant: "За відео",
  goal: "виміряти поверхневий натяг води методом відриву крапель.",
  equipment: "відео досліду, калькулятор",
  sheetName: "Поверхневий натяг (відео)",
  meta: {
    title: "Вимірювання поверхневого натягу рідини (відео) — лабораторна робота № 8, 10 клас",
    description: "Виміряйте поверхневий натяг води методом відриву крапель.",
  },
  Content,
};

export default lab;
