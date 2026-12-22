import { PendulumBlank } from "@/components/lab/g10/pendulum";
import { PendulumBench } from "@/components/lab/g10/pendulum-bench";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";


function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[5]} variant="model" media={<PendulumBench />} />;
  return <PendulumBlank variant="model" sheetName="Дослідження коливань нитяного маятника (модель)" media={<PendulumBench />} />;
}

const lab: LabDefinition = {
  slug: "pendulum-model",
  grade: 10,
  badge: "5.4",
  number: "№ 5",
  title: "Дослідження коливань нитяного маятника, вимірювання прискорення вільного падіння",
  variant: "Симуляція (модель)",
  goal: "виготовити нитяний маятник, визначити за його допомогою прискорення вільного падіння; переконатися в справедливості формули Гюйґенса.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Нитяний маятник»)",
  sheetName: "Дослідження коливань нитяного маятника (модель)",
  meta: {
    title: "Дослідження коливань нитяного маятника, вимірювання прискорення вільного падіння (модель) — лабораторна робота № 5, 10 клас",
    description: "Визначте прискорення вільного падіння за допомогою нитяного маятника й перевірте формулу Гюйґенса.",
  },
  Content,
};

export default lab;
