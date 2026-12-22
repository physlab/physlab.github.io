import { IsothermBlank } from "@/components/lab/g10/isotherm";
import { Simulation } from "@/components/lab/lab-shell";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";

const EXPERIMENT_VIDEO = "https://www.youtube.com/embed/VoN4eEcjqIE";

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[6]} variant="video" media={<Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />} />;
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
