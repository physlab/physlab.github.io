import { TransformerBlank, TransformerBench } from "@/components/lab/nush/grade12";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 12 клас, № 3 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["12.3"]} variant="model" media={<TransformerBench />} />;
  return <TransformerBlank variant="model" sheetName="Трансформатор (модель)" media={<TransformerBench />} />;
}

const lab: LabDefinition = {
  slug: "nush-transformer-model",
  grade: 11,
  nush: "12.3",
  badge: "3.3",
  number: "№ 3",
  title: "Вивчення передачі енергії за допомогою трансформатора",
  variant: "Симуляція (модель)",
  goal: "визначити коефіцієнт трансформації та ККД трансформатора.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Розбірний трансформатор»), калькулятор",
  sheetName: "Трансформатор (модель)",
  meta: {
    title: "Вивчення передачі енергії за допомогою трансформатора (модель) — лабораторна робота № 3, 12 клас (НУШ)",
    description: "Визначити коефіцієнт трансформації та ККД трансформатора.",
  },
  Content,
};

export default lab;
