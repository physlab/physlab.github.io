import { TransformerBlank } from "@/components/lab/nush/grade12";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 12 клас, № 3 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["12.3"]} variant="instruments" />;
  return <TransformerBlank variant="instruments" sheetName="Трансформатор" />;
}

const lab: LabDefinition = {
  slug: "nush-transformer",
  grade: 11,
  nush: "12.3",
  badge: "3.1",
  number: "№ 3",
  title: "Вивчення передачі енергії за допомогою трансформатора",
  goal: "визначити коефіцієнт трансформації та ККД трансформатора.",
  equipment: "розбірний трансформатор з котушками різної кількості витків, джерело змінної напруги до 12 В, два амперметри і два вольтметри змінного струму (мультиметри), навантаження (резистор, лампа), з’єднувальні проводи",
  sheetName: "Трансформатор",
  meta: {
    title: "Вивчення передачі енергії за допомогою трансформатора — лабораторна робота № 3, 12 клас (НУШ)",
    description: "Визначити коефіцієнт трансформації та ККД трансформатора.",
  },
  Content,
};

export default lab;
