import { IsothermBlank } from "@/components/lab/g10/isotherm";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G10 } from "@/components/lab/oop-g10";


function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G10[6]} variant="instruments" />;
  return <IsothermBlank variant="instruments" sheetName="Ізотермічний процес"  />;
}

const lab: LabDefinition = {
  slug: "isothermal-process",
  grade: 10,
  badge: "6.1",
  number: "№ 6",
  title: "Дослідження ізотермічного процесу",
  goal: "експериментально перевірити закон Бойля — Маріотта для кількох термодинамічних станів газу.",
  equipment: "скляна трубка завдовжки 50–60 см, запаяна з одного кінця, циліндрична скляна посудина заввишки приблизно 45 см, наповнена водою, барометр-анероїд (один на клас), штатив із муфтою та кільцем, лінійка.",
  sheetName: "Ізотермічний процес",
  meta: {
    title: "Дослідження ізотермічного процесу — лабораторна робота № 6, 10 клас",
    description: "Перевірте закон Бойля — Маріотта для кількох станів повітря в запаяній трубці.",
  },
  Content,
};

export default lab;
