import { PendulumBlank } from "@/components/lab/g10/pendulum";
import { Simulation } from "@/components/lab/lab-shell";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";

const EXPERIMENT_VIDEO = "https://www.youtube.com/embed/hoRZu1i9Fgo";

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[5]} variant="video" media={<Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />} />;
  return <PendulumBlank variant="video" sheetName="Дослідження коливань нитяного маятника (відео)" media={<Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />} />;
}

const lab: LabDefinition = {
  slug: "pendulum-video",
  grade: 10,
  badge: "5.2",
  number: "№ 5",
  title: "Дослідження коливань нитяного маятника, вимірювання прискорення вільного падіння",
  variant: "За відео",
  goal: "виготовити нитяний маятник, визначити за його допомогою прискорення вільного падіння; переконатися в справедливості формули Гюйґенса.",
  equipment: "відео досліду (штатив, кулька на нитці, вимірювальна стрічка, секундомір), калькулятор",
  sheetName: "Дослідження коливань нитяного маятника (відео)",
  meta: {
    title: "Дослідження коливань нитяного маятника, вимірювання прискорення вільного падіння (відео) — лабораторна робота № 5, 10 клас",
    description: "Визначте прискорення вільного падіння за допомогою нитяного маятника й перевірте формулу Гюйґенса.",
  },
  Content,
};

export default lab;
