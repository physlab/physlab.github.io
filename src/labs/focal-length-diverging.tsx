import { DivergingLensBlank } from "@/components/lab/optics/lens-blanks";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G9_DIVSYS } from "@/components/lab/oop-g9";
import type { LabDefinition } from "./types";

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G9_DIVSYS} variant="instruments" />;
  return <DivergingLensBlank variant="instruments" sheetName="Фокусна відстань розсіювальної лінзи" />;
}

const lab: LabDefinition = {
  slug: "focal-length-diverging",
  grade: 9,
  badge: "9.1",
  number: "№ 9",
  title: "Визначення фокусної відстані та оптичної сили розсіювальної лінзи",
  goal: "визначити фокусну відстань та оптичну силу розсіювальної лінзи.",
  equipment: "розсіювальна лінза, збиральна лінза більшої оптичної сили, екран, свічка (лампа), оптична лава або лінійка завдовжки 1 м",
  sheetName: "Фокусна відстань розсіювальної лінзи",
  meta: {
    title: "Визначення фокусної відстані та оптичної сили розсіювальної лінзи (з приладами) — лабораторна робота № 9",
    description: "Визначте оптичну силу розсіювальної лінзи методом системи двох лінз.",
  },
  Content,
};

export default lab;
