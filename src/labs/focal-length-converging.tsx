import { ConvergingLensBlank } from "@/components/lab/optics/lens-blanks";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G9 } from "@/components/lab/oop-g9";
import type { LabDefinition } from "./types";

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G9[8]} variant="instruments" />;
  return <ConvergingLensBlank variant="instruments" sheetName="Фокусна відстань збиральної лінзи" />;
}

const lab: LabDefinition = {
  slug: "focal-length-converging",
  grade: 9,
  badge: "8.1",
  number: "№ 8",
  title: "Визначення фокусної відстані та оптичної сили збиральної лінзи",
  goal: "визначити фокусну відстань та оптичну силу збиральної лінзи.",
  equipment: "збиральна лінза на підставці, екран, свічка (лампа з фігурною щілиною), оптична лава або лінійка завдовжки 1 м",
  sheetName: "Фокусна відстань збиральної лінзи",
  meta: {
    title: "Визначення фокусної відстані та оптичної сили збиральної лінзи (з приладами) — лабораторна робота № 8",
    description: "Визначте фокусну відстань та оптичну силу збиральної лінзи на оптичній лаві.",
  },
  Content,
};

export default lab;
