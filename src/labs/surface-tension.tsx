import { SurfaceTensionBlank } from "@/components/lab/g10/surface-tension";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";


function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[8]} variant="instruments" />;
  return <SurfaceTensionBlank variant="instruments" sheetName="Поверхневий натяг"  />;
}

const lab: LabDefinition = {
  slug: "surface-tension",
  grade: 10,
  badge: "8.1",
  number: "№ 8",
  title: "Вимірювання поверхневого натягу рідини",
  goal: "виміряти поверхневий натяг води методом відриву крапель.",
  equipment: "штангенциркуль, медичний шприц об’ємом 2 мл без голки, зубочистка, склянка з дистильованою водою.",
  sheetName: "Поверхневий натяг",
  meta: {
    title: "Вимірювання поверхневого натягу рідини — лабораторна робота № 8, 10 клас",
    description: "Виміряйте поверхневий натяг води методом відриву крапель.",
  },
  Content,
};

export default lab;
