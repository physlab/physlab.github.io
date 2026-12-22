import { InterferenceBlank, InterferenceBench } from "@/components/lab/nush/grade12";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 12 клас, № 7 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["12.7"]} variant="model" media={<InterferenceBench />} />;
  return <InterferenceBlank variant="model" sheetName="Інтерференція і дифракція (модель)" media={<InterferenceBench />} />;
}

const lab: LabDefinition = {
  slug: "nush-interference-diffraction-model",
  grade: 11,
  nush: "12.7",
  badge: "7.3",
  number: "№ 7",
  title: "Спостереження інтерференції та дифракції світла",
  variant: "Симуляція (модель)",
  goal: "спостерігати інтерференцію і дифракцію світла, дослідити залежність інтерференційної картини від довжини хвилі та параметрів установки.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Лазер, щілини й екран»), калькулятор",
  sheetName: "Інтерференція і дифракція (модель)",
  meta: {
    title: "Спостереження інтерференції та дифракції світла (модель) — лабораторна робота № 7, 12 клас (НУШ)",
    description: "Спостерігати інтерференцію і дифракцію світла, дослідити залежність інтерференційної картини від довжини хвилі та параметрів установки.",
  },
  Content,
};

export default lab;
