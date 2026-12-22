import { ConnectedBodiesBlank } from "@/components/lab/g10/connected-bodies";
import { Simulation } from "@/components/lab/lab-shell";
import type { LabDefinition } from "./types";

const EXPERIMENT_VIDEO = "https://www.youtube.com/embed/0hVNIaI7AH4";

function Content() {
  return <ConnectedBodiesBlank variant="video" sheetName="Рух зв'язаних тіл (відео)" media={<Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />} />;
}

const lab: LabDefinition = {
  slug: "connected-bodies-video",
  grade: 10,
  badge: "3.2",
  number: "№ 3",
  title: "Дослідження руху зв'язаних тіл",
  variant: "За відео",
  goal: "визначити коефіцієнт тертя ковзання дерева по дереву.",
  equipment: "відео досліду (брусок, дерев’яна поверхня, нерухомий блок, важок 100 г, нитка, лінійка, терези, секундомір), калькулятор",
  sheetName: "Рух зв'язаних тіл (відео)",
  meta: {
    title: "Дослідження руху зв'язаних тіл (відео) — лабораторна робота № 3, 10 клас",
    description: "Визначте коефіцієнт тертя ковзання дерева по дереву за рухом зв’язаних тіл.",
  },
  Content,
};

export default lab;
