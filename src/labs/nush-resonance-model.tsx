import { ResonanceBlank, ResonanceBench } from "@/components/lab/nush/waves";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 11 клас, № 5 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.5"]} variant="model" media={<ResonanceBench />} />;
  return <ResonanceBlank variant="model" sheetName="Резонанс (модель)" media={<ResonanceBench />} />;
}

const lab: LabDefinition = {
  slug: "nush-resonance-model",
  grade: 11,
  graph: true,
  nush: "11.5",
  badge: "5.2",
  number: "№ 5",
  title: "Вивчення явища резонансу",
  variant: "Симуляція (модель)",
  goal: "дослідити залежність амплітуди вимушених коливань від частоти зовнішньої сили, визначити резонансну частоту.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Пружинний маятник зі збудником»), калькулятор",
  sheetName: "Резонанс (модель)",
  meta: {
    title: "Вивчення явища резонансу (модель) — лабораторна робота № 5, 11 клас (НУШ)",
    description: "Дослідити залежність амплітуди вимушених коливань від частоти зовнішньої сили, визначити резонансну частоту.",
  },
  Content,
};

export default lab;
