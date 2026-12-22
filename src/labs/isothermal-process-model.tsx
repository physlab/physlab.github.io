import { IsothermBlank } from "@/components/lab/g10/isotherm";
import { IsothermBench } from "@/components/lab/g10/isotherm-bench";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";


function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[6]} variant="model" media={<IsothermBench />} />;
  return <IsothermBlank variant="model" sheetName="Ізотермічний процес (модель)" media={<IsothermBench />} />;
}

const lab: LabDefinition = {
  slug: "isothermal-process-model",
  grade: 10,
  badge: "6.4",
  number: "№ 6",
  title: "Дослідження ізотермічного процесу",
  variant: "Симуляція (модель)",
  goal: "експериментально перевірити закон Бойля — Маріотта для кількох термодинамічних станів газу.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Трубка з повітрям у воді»)",
  sheetName: "Ізотермічний процес (модель)",
  meta: {
    title: "Дослідження ізотермічного процесу (модель) — лабораторна робота № 6, 10 клас",
    description: "Перевірте закон Бойля — Маріотта для кількох станів повітря в запаяній трубці.",
  },
  Content,
};

export default lab;
