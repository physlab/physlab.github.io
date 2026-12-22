import { HumidityBlank } from "@/components/lab/g10/humidity";
import { Simulation } from "@/components/lab/lab-shell";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";

const EXPERIMENT_VIDEO = "https://www.youtube.com/embed/6LMr2oP6_QQ";

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[7]} variant="video" media={<Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />} />;
  return <HumidityBlank variant="video" sheetName="Відносна вологість повітря (відео)" media={<Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />} />;
}

const lab: LabDefinition = {
  slug: "humidity-video",
  grade: 10,
  badge: "7.2",
  number: "№ 7",
  title: "Вимірювання відносної вологості повітря",
  variant: "За відео",
  goal: "виготовити установку для вимірювання відносної вологості повітря і з її допомогою виміряти відносну та абсолютну вологість повітря в кабінеті фізики.",
  equipment: "відео досліду, калькулятор",
  sheetName: "Відносна вологість повітря (відео)",
  meta: {
    title: "Вимірювання відносної вологості повітря (відео) — лабораторна робота № 7, 10 клас",
    description: "Виготовте психрометр і визначте відносну та абсолютну вологість повітря.",
  },
  Content,
};

export default lab;
