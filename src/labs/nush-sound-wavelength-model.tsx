import { SoundBlank, SoundTubeBench } from "@/components/lab/nush/waves";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 11 клас, № 4 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.4"]} variant="model" media={<SoundTubeBench />} />;
  return <SoundBlank variant="model" sheetName="Швидкість звуку (модель)" media={<SoundTubeBench />} />;
}

const lab: LabDefinition = {
  slug: "nush-sound-wavelength-model",
  grade: 11,
  nush: "11.4",
  badge: "4.3",
  number: "№ 4",
  title: "Вимірювання довжини звукової хвилі та швидкості звуку",
  variant: "Симуляція (модель)",
  goal: "виміряти довжину звукової хвилі методом акустичного резонансу та визначити швидкість звуку в повітрі.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Резонансна трубка з камертоном»), калькулятор",
  sheetName: "Швидкість звуку (модель)",
  meta: {
    title: "Вимірювання довжини звукової хвилі та швидкості звуку (модель) — лабораторна робота № 4, 11 клас (НУШ)",
    description: "Виміряти довжину звукової хвилі методом акустичного резонансу та визначити швидкість звуку в повітрі.",
  },
  Content,
};

export default lab;
