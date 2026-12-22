import { SurfaceTensionBlank } from "@/components/lab/g10/surface-tension";
import { DropsBench } from "@/components/lab/g10/drops-bench";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";


function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[8]} variant="model" media={<DropsBench />} />;
  return <SurfaceTensionBlank variant="model" sheetName="Поверхневий натяг (модель)" media={<DropsBench />} />;
}

const lab: LabDefinition = {
  slug: "surface-tension-model",
  grade: 10,
  badge: "8.3",
  number: "№ 8",
  title: "Вимірювання поверхневого натягу рідини",
  variant: "Симуляція (модель)",
  goal: "виміряти поверхневий натяг води методом відриву крапель.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Метод відриву крапель»)",
  sheetName: "Поверхневий натяг (модель)",
  meta: {
    title: "Вимірювання поверхневого натягу рідини (модель) — лабораторна робота № 8, 10 клас",
    description: "Виміряйте поверхневий натяг води методом відриву крапель.",
  },
  Content,
};

export default lab;
