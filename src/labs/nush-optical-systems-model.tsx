import { OpticalSystemsBlank } from "@/components/lab/optics/lens-blanks";
import { OpticalSystemsBench } from "@/components/lab/optics/systems-bench";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["12.6"]} variant="model" media={<OpticalSystemsBench />} />;
  return <OpticalSystemsBlank variant="model" sheetName="Оптичні системи (модель)" media={<OpticalSystemsBench />} />;
}

const lab: LabDefinition = {
  slug: "nush-optical-systems-model",
  grade: 11,
  nush: "12.6",
  badge: "6.2",
  number: "№ 6",
  title: "Дослідження оптичних систем",
  variant: "Симуляція (модель)",
  goal: "дослідити хід променів у телескопі та мікроскопі, визначити їх збільшення.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Хід променів у телескопі та мікроскопі»), калькулятор",
  sheetName: "Оптичні системи (модель)",
  meta: {
    title: "Дослідження оптичних систем (модель) — лабораторна робота № 6",
    description: "Модель ходу променів у телескопі Кеплера і мікроскопі.",
  },
  Content,
};

export default lab;
