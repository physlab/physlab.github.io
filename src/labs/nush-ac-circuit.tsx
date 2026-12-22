import { AcCircuitBlank } from "@/components/lab/nush/grade12";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 12 клас, № 1 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["12.1"]} variant="instruments" />;
  return <AcCircuitBlank variant="instruments" sheetName="Коло змінного струму" />;
}

const lab: LabDefinition = {
  slug: "nush-ac-circuit",
  grade: 11,
  nush: "12.1",
  badge: "1.1",
  number: "№ 1",
  title: "Дослідження електричного кола змінного струму",
  goal: "виміряти активний, індуктивний і ємнісний опори, перевірити закон Ома для кола змінного струму.",
  equipment: "генератор змінної напруги (або знижувальний трансформатор 12 В), резистор, котушка з осердям, конденсатор, амперметр і вольтметр змінного струму (мультиметри), з’єднувальні проводи",
  sheetName: "Коло змінного струму",
  meta: {
    title: "Дослідження електричного кола змінного струму — лабораторна робота № 1, 12 клас (НУШ)",
    description: "Виміряти активний, індуктивний і ємнісний опори, перевірити закон Ома для кола змінного струму.",
  },
  Content,
};

export default lab;
