import { CircularMotionBlank } from "@/components/lab/g10/circular-motion";
import { Simulation } from "@/components/lab/lab-shell";
import type { LabDefinition } from "./types";

const EXPERIMENT_VIDEO = "https://www.youtube.com/embed/im5JuHiMYL8";

function Content() {
  return <CircularMotionBlank variant="video" sheetName="Рух тіла по колу (відео)" media={<Simulation src={EXPERIMENT_VIDEO} title="Відеоексперимент" />} />;
}

const lab: LabDefinition = {
  slug: "circular-motion-video",
  grade: 10,
  badge: "2.2",
  number: "№ 2",
  title: "Вивчення руху тіла по колу",
  variant: "За відео",
  goal: "визначити характеристики рівномірного руху кульки по колу: період обертання, обертову частоту, лінійну швидкість, доцентрове прискорення й модуль рівнодійної сил, які надають кульці цього прискорення.",
  equipment: "відео досліду (штатив, нитка, кулька, аркуш із колами, терези, секундомір, динамометр), калькулятор",
  sheetName: "Рух тіла по колу (відео)",
  meta: {
    title: "Вивчення руху тіла по колу (відео) — лабораторна робота № 2, 10 клас",
    description: "Визначте період, частоту, швидкість і доцентрове прискорення кульки конічного маятника.",
  },
  Content,
};

export default lab;
