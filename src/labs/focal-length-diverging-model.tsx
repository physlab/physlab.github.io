import { DivergingLensBlank } from "@/components/lab/optics/lens-blanks";
import { LensBench } from "@/components/lab/optics/lens-bench";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G9_DIVSYS } from "@/components/lab/oop-g9";
import type { LabDefinition } from "./types";

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G9_DIVSYS} variant="model" media={<LensBench mode="diverging" />} />;
  return <DivergingLensBlank variant="model" sheetName="Фокусна відстань розсіювальної лінзи (модель)" media={<LensBench mode="diverging" />} />;
}

const lab: LabDefinition = {
  slug: "focal-length-diverging-model",
  grade: 9,
  badge: "9.3",
  number: "№ 9",
  title: "Визначення фокусної відстані та оптичної сили розсіювальної лінзи",
  variant: "Симуляція (модель)",
  goal: "визначити фокусну відстань та оптичну силу розсіювальної лінзи.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна оптична лава з двома лінзами), калькулятор",
  sheetName: "Фокусна відстань розсіювальної лінзи (модель)",
  meta: {
    title: "Визначення фокусної відстані та оптичної сили розсіювальної лінзи (модель) — лабораторна робота № 9",
    description: "Визначте оптичну силу розсіювальної лінзи на віртуальній оптичній лаві методом системи двох лінз.",
  },
  Content,
};

export default lab;
