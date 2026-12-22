import { AccelerationBlank } from "@/components/lab/g10/acceleration";
import { Simulation } from "@/components/lab/lab-shell";
import type { LabDefinition } from "./types";

const EXPERIMENT_VIDEO = "https://www.youtube.com/embed/94uiGG66NjI";

function Content() {
  return <AccelerationBlank variant="video" sheetName="Прискорення (відео)" media={<Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />} />;
}

const lab: LabDefinition = {
  slug: "acceleration-video",
  grade: 10,
  badge: "1.2",
  number: "№ 1",
  title: "Визначення прискорення тіла в ході рівноприскореного прямолінійного руху",
  variant: "За відео",
  goal: "визначити прискорення руху кульки, яка скочується похилим жолобом.",
  equipment: "відео досліду (жолоб, кулька, штатив, секундомір, вимірювальна стрічка, металевий циліндр), калькулятор",
  sheetName: "Прискорення (відео)",
  meta: {
    title: "Визначення прискорення тіла в ході рівноприскореного прямолінійного руху (відео) — лабораторна робота № 1, 10 клас",
    description: "Визначте прискорення кульки, яка скочується похилим жолобом, оцініть похибки вимірювання.",
  },
  Content,
};

export default lab;
