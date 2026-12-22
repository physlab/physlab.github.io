import { WheatstoneBlank, WheatstoneBench } from "@/components/lab/nush/electric11";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 11 клас, № 10 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.10"]} variant="model" media={<WheatstoneBench />} />;
  return <WheatstoneBlank variant="model" sheetName="Місток Уітстона (модель)" media={<WheatstoneBench />} />;
}

const lab: LabDefinition = {
  slug: "nush-wheatstone-bridge-model",
  grade: 11,
  nush: "11.10",
  badge: "10.3",
  number: "№ 10",
  title: "Вимірювання електричного опору за допомогою містка Уітстона",
  variant: "Симуляція (модель)",
  goal: "виміряти опір резисторів методом містка Уітстона, перевірити закони послідовного і паралельного з’єднань.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Місток Уітстона з реохордом»), калькулятор",
  sheetName: "Місток Уітстона (модель)",
  meta: {
    title: "Вимірювання електричного опору за допомогою містка Уітстона (модель) — лабораторна робота № 10, 11 клас (НУШ)",
    description: "Виміряти опір резисторів методом містка Уітстона, перевірити закони послідовного і паралельного з’єднань.",
  },
  Content,
};

export default lab;
