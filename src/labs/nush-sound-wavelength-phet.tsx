import { SoundBlank } from "@/components/lab/nush/waves";
import { Simulation } from "@/components/lab/lab-shell";
import { phetUrl } from "@/components/lab/nush/kit";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";

const SIMULATION_URL = phetUrl("wave-interference", "1");

/* НУШ 11 клас, № 4 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.4"]} variant="simulation" media={<Simulation src={SIMULATION_URL} title="PhET: Wave Interference" />} />;
  return <SoundBlank variant="phet" sheetName="Швидкість звуку (PhET)" media={<Simulation src={SIMULATION_URL} title="PhET: Wave Interference" />} />;
}

const lab: LabDefinition = {
  slug: "nush-sound-wavelength-phet",
  grade: 11,
  nush: "11.4",
  badge: "4.2",
  number: "№ 4",
  title: "Вимірювання довжини звукової хвилі та швидкості звуку",
  variant: "Симуляція PhET",
  goal: "виміряти довжину звукової хвилі методом акустичного резонансу та визначити швидкість звуку в повітрі.",
  equipment: "комп’ютер або смартфон з доступом до інтернету (симуляція PhET «Wave Interference»), калькулятор",
  sheetName: "Швидкість звуку (PhET)",
  meta: {
    title: "Вимірювання довжини звукової хвилі та швидкості звуку (PhET) — лабораторна робота № 4, 11 клас (НУШ)",
    description: "Виміряти довжину звукової хвилі методом акустичного резонансу та визначити швидкість звуку в повітрі.",
  },
  Content,
};

export default lab;
