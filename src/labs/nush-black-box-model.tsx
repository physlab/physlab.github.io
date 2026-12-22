import { BlackBoxBlank, BlackBoxBench } from "@/components/lab/nush/electric11";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 11 клас, № 12 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.12"]} variant="model" media={<BlackBoxBench />} />;
  return <BlackBoxBlank variant="model" sheetName="Чорна скринька (модель)" media={<BlackBoxBench />} />;
}

const lab: LabDefinition = {
  slug: "nush-black-box-model",
  grade: 11,
  nush: "11.12",
  badge: "12.2",
  number: "№ 12",
  title: "Дослідження електричної «чорної скриньки»",
  variant: "Симуляція (модель)",
  goal: "визначити вміст «чорної скриньки» (елементи та схему їх з’єднання) за вимірюваннями на її виводах.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Чорна скринька і мультиметр»), калькулятор",
  sheetName: "Чорна скринька (модель)",
  meta: {
    title: "Дослідження електричної «чорної скриньки» (модель) — лабораторна робота № 12, 11 клас (НУШ)",
    description: "Визначити вміст «чорної скриньки» (елементи та схему їх з’єднання) за вимірюваннями на її виводах.",
  },
  Content,
};

export default lab;
