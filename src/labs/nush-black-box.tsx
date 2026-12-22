import { BlackBoxBlank } from "@/components/lab/nush/electric11";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { NUSH_OOP } from "@/components/lab/oop-nush";
import type { LabDefinition } from "./types";


/* НУШ 11 клас, № 12 (модельна програма «Фізика. 10–12 класи. Поглиблений рівень») */
function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={NUSH_OOP["11.12"]} variant="instruments" />;
  return <BlackBoxBlank variant="instruments" sheetName="Чорна скринька" />;
}

const lab: LabDefinition = {
  slug: "nush-black-box",
  grade: 11,
  nush: "11.12",
  badge: "12.1",
  number: "№ 12",
  title: "Дослідження електричної «чорної скриньки»",
  goal: "визначити вміст «чорної скриньки» (елементи та схему їх з’єднання) за вимірюваннями на її виводах.",
  equipment: "«чорна скринька» з трьома виводами, мультиметр (омметр і вольтметр), з’єднувальні проводи",
  sheetName: "Чорна скринька",
  meta: {
    title: "Дослідження електричної «чорної скриньки» — лабораторна робота № 12, 11 клас (НУШ)",
    description: "Визначити вміст «чорної скриньки» (елементи та схему їх з’єднання) за вимірюваннями на її виводах.",
  },
  Content,
};

export default lab;
