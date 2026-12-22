import { SoundBlank } from "@/components/lab/nush/waves";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 11 клас, № 4 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.4"]} variant="instruments" />;
  return <SoundBlank variant="instruments" sheetName="Швидкість звуку" />;
}

const lab: LabDefinition = {
  slug: "nush-sound-wavelength",
  grade: 11,
  nush: "11.4",
  badge: "4.1",
  number: "№ 4",
  title: "Вимірювання довжини звукової хвилі та швидкості звуку",
  goal: "виміряти довжину звукової хвилі методом акустичного резонансу та визначити швидкість звуку в повітрі.",
  equipment: "скляна трубка (мензурка) завдовжки 0,8–1 м, посудина з водою і гумова трубка, камертони відомої частоти (або генератор і динамік), гумовий молоточок, лінійка, термометр",
  sheetName: "Швидкість звуку",
  meta: {
    title: "Вимірювання довжини звукової хвилі та швидкості звуку — лабораторна робота № 4, 11 клас (НУШ)",
    description: "Виміряти довжину звукової хвилі методом акустичного резонансу та визначити швидкість звуку в повітрі.",
  },
  Content,
};

export default lab;
