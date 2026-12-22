import { ConnectedBodiesBlank } from "@/components/lab/g10/connected-bodies";
import { ConnectedBench } from "@/components/lab/g10/connected-bench";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";


function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[3]} variant="model" media={<ConnectedBench />} />;
  return <ConnectedBodiesBlank variant="model" sheetName="Рух зв'язаних тіл (модель)" media={<ConnectedBench />} />;
}

const lab: LabDefinition = {
  slug: "connected-bodies-model",
  grade: 10,
  badge: "3.3",
  number: "№ 3",
  title: "Дослідження руху зв'язаних тіл",
  variant: "Симуляція (модель)",
  goal: "визначити коефіцієнт тертя ковзання дерева по дереву.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Зв’язані тіла»)",
  sheetName: "Рух зв'язаних тіл (модель)",
  meta: {
    title: "Дослідження руху зв'язаних тіл (модель) — лабораторна робота № 3, 10 клас",
    description: "Визначте коефіцієнт тертя ковзання дерева по дереву за рухом зв’язаних тіл.",
  },
  Content,
};

export default lab;
