import { IsothermBlank } from "@/components/lab/g10/isotherm";
import { Simulation } from "@/components/lab/lab-shell";
import type { LabDefinition } from "./types";

const EXPERIMENT_VIDEO = "https://www.youtube.com/embed/VoN4eEcjqIE";

function Content() {
  return <IsothermBlank variant="video" sheetName="Ізотермічний процес (відео)" media={<Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />} />;
}

const lab: LabDefinition = {
  slug: "isothermal-process-video",
  grade: 10,
  badge: "6.2",
  number: "№ 6",
  title: "Дослідження ізотермічного процесу",
  variant: "За відео",
  goal: "експериментально перевірити закон Бойля — Маріотта для кількох термодинамічних станів газу.",
  equipment: "відео досліду, калькулятор",
  sheetName: "Ізотермічний процес (відео)",
  meta: {
    title: "Дослідження ізотермічного процесу (відео) — лабораторна робота № 6, 10 клас",
    description: "Перевірте закон Бойля — Маріотта для кількох станів повітря в запаяній трубці.",
  },
  Content,
};

export default lab;
