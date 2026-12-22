import { OpticalSystemsBlank } from "@/components/lab/optics/lens-blanks";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["12.6"]} variant="instruments" />;
  return <OpticalSystemsBlank variant="instruments" sheetName="Оптичні системи" />;
}

const lab: LabDefinition = {
  slug: "nush-optical-systems",
  grade: 11,
  nush: "12.6",
  badge: "6.1",
  number: "№ 6",
  title: "Дослідження оптичних систем",
  goal: "дослідити хід променів у телескопі та мікроскопі, визначити їх збільшення.",
  equipment: "дві збиральні лінзи з різними фокусними відстанями (довгофокусна і короткофокусна), оптична лава або лінійка, екран (калька), міліметрова шкала, лампа",
  sheetName: "Оптичні системи",
  meta: {
    title: "Дослідження оптичних систем (з приладами) — лабораторна робота № 6",
    description: "Дослідіть оптичні системи: телескоп Кеплера і мікроскоп.",
  },
  Content,
};

export default lab;
