import { CircularMotionBlank } from "@/components/lab/g10/circular-motion";
import { CircleBench } from "@/components/lab/g10/circle-bench";
import type { LabDefinition } from "./types";


function Content() {
  return <CircularMotionBlank variant="model" sheetName="Рух тіла по колу (модель)" media={<CircleBench />} />;
}

const lab: LabDefinition = {
  slug: "circular-motion-model",
  grade: 10,
  badge: "2.3",
  number: "№ 2",
  title: "Вивчення руху тіла по колу",
  variant: "Симуляція (модель)",
  goal: "визначити характеристики рівномірного руху кульки по колу: період обертання, обертову частоту, лінійну швидкість, доцентрове прискорення й модуль рівнодійної сил, які надають кульці цього прискорення.",
  equipment: "комп’ютер або смартфон з браузером (віртуальна модель «Конічний маятник»)",
  sheetName: "Рух тіла по колу (модель)",
  meta: {
    title: "Вивчення руху тіла по колу (модель) — лабораторна робота № 2, 10 клас",
    description: "Визначте період, частоту, швидкість і доцентрове прискорення кульки конічного маятника.",
  },
  Content,
};

export default lab;
