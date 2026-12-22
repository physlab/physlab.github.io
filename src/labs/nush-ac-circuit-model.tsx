import { AcCircuitBlank, AcCircuitBench } from "@/components/lab/nush/grade12";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 12 клас, № 1 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["12.1"]} variant="model" media={<AcCircuitBench />} />;
  return <AcCircuitBlank variant="model" sheetName="Коло змінного струму (модель)" media={<AcCircuitBench />} />;
}

const lab: LabDefinition = {
  slug: "nush-ac-circuit-model",
  grade: 11,
  nush: "12.1",
  badge: "1.3",
  number: "№ 1",
  title: "Дослідження електричного кола змінного струму",
  variant: "Симуляція (модель)",
  goal: "виміряти активний, індуктивний і ємнісний опори, перевірити закон Ома для кола змінного струму.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «RLC-коло змінного струму»), калькулятор",
  sheetName: "Коло змінного струму (модель)",
  meta: {
    title: "Дослідження електричного кола змінного струму (модель) — лабораторна робота № 1, 12 клас (НУШ)",
    description: "Виміряти активний, індуктивний і ємнісний опори, перевірити закон Ома для кола змінного струму.",
  },
  Content,
};

export default lab;
