import { InterferenceBlank } from "@/components/lab/nush/grade12";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 12 клас, № 7 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["12.7"]} variant="instruments" />;
  return <InterferenceBlank variant="instruments" sheetName="Інтерференція і дифракція" />;
}

const lab: LabDefinition = {
  slug: "nush-interference-diffraction",
  grade: 11,
  nush: "12.7",
  badge: "7.1",
  number: "№ 7",
  title: "Спостереження інтерференції та дифракції світла",
  goal: "спостерігати інтерференцію і дифракцію світла, дослідити залежність інтерференційної картини від довжини хвилі та параметрів установки.",
  equipment: "лазерна указка (червона, зелена), пластинки з однією і двома щілинами, тонка нитка, дифракційна ґратка, екран, вимірювальна стрічка, лінійка",
  sheetName: "Інтерференція і дифракція",
  meta: {
    title: "Спостереження інтерференції та дифракції світла — лабораторна робота № 7, 12 клас (НУШ)",
    description: "Спостерігати інтерференцію і дифракцію світла, дослідити залежність інтерференційної картини від довжини хвилі та параметрів установки.",
  },
  Content,
};

export default lab;
