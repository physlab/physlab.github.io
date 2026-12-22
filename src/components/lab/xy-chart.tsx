import { DiodeIVChart } from "./diode-iv-chart";

/** Автоматичний графік y(x) за клітинками таблиці (точки, з’єднані плавною лінією) */
export function XYChart({ xIds, yIds, xLabel, yLabel }: { xIds: string[]; yIds: string[]; xLabel: string; yLabel: string }) {
  return <DiodeIVChart uIds={xIds} iIds={yIds} xLabel={xLabel} yLabel={yLabel} />;
}
