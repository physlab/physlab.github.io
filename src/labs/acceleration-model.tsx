import { AccelerationBlank } from "@/components/lab/g10/acceleration";
import { AccelBench } from "@/components/lab/g10/accel-bench";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";


function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[1]} variant="model" media={<AccelBench />} />;
  return <AccelerationBlank variant="model" sheetName="Прискорення (модель)" media={<AccelBench />} />;
}

const lab: LabDefinition = {
  slug: "acceleration-model",
  grade: 10,
  badge: "1.3",
  number: "№ 1",
  title: "Визначення прискорення тіла в ході рівноприскореного прямолінійного руху",
  variant: "Симуляція (модель)",
  goal: "визначити прискорення руху кульки, яка скочується похилим жолобом.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Кулька на похилому жолобі»)",
  sheetName: "Прискорення (модель)",
  meta: {
    title: "Визначення прискорення тіла в ході рівноприскореного прямолінійного руху (модель) — лабораторна робота № 1, 10 клас",
    description: "Визначте прискорення кульки, яка скочується похилим жолобом, оцініть похибки вимірювання.",
  },
  Content,
};

export default lab;
