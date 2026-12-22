import { HumidityBlank } from "@/components/lab/g10/humidity";
import { HumidityBench } from "@/components/lab/g10/humidity-bench";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";


function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[7]} variant="model" media={<HumidityBench />} />;
  return <HumidityBlank variant="model" sheetName="Відносна вологість повітря (модель)" media={<HumidityBench />} />;
}

const lab: LabDefinition = {
  slug: "humidity-model",
  grade: 10,
  badge: "7.3",
  number: "№ 7",
  title: "Вимірювання відносної вологості повітря",
  variant: "Симуляція (модель)",
  goal: "виготовити установку для вимірювання відносної вологості повітря і з її допомогою виміряти відносну та абсолютну вологість повітря в кабінеті фізики.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Психрометр»)",
  sheetName: "Відносна вологість повітря (модель)",
  meta: {
    title: "Вимірювання відносної вологості повітря (модель) — лабораторна робота № 7, 10 клас",
    description: "Виготовте психрометр і визначте відносну та абсолютну вологість повітря.",
  },
  Content,
};

export default lab;
