import { ConvergingLensBlank } from "@/components/lab/optics/lens-blanks";
import { LensBench } from "@/components/lab/optics/lens-bench";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G9 } from "@/components/lab/oop-g9";
import type { LabDefinition } from "./types";

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G9[8]} variant="model" media={<LensBench mode="converging" />} />;
  return <ConvergingLensBlank variant="model" sheetName="Фокусна відстань збиральної лінзи (модель)" media={<LensBench mode="converging" />} />;
}

const lab: LabDefinition = {
  slug: "focal-length-converging-model",
  grade: 9,
  badge: "8.3",
  number: "№ 8",
  title: "Визначення фокусної відстані та оптичної сили збиральної лінзи",
  variant: "Симуляція (модель)",
  goal: "визначити фокусну відстань та оптичну силу збиральної лінзи.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна оптична лава), калькулятор",
  sheetName: "Фокусна відстань збиральної лінзи (модель)",
  meta: {
    title: "Визначення фокусної відстані та оптичної сили збиральної лінзи (модель) — лабораторна робота № 8",
    description: "Визначте фокусну відстань та оптичну силу збиральної лінзи на віртуальній оптичній лаві.",
  },
  Content,
};

export default lab;
