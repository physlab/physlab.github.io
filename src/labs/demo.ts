import type { Grade, LabDefinition } from "./types";
import { groupLabs } from "./groups";
import { gradesInUse, labsByGrade } from "./registry";

/**
 * Роботи для демо-сторінки /demo (ознайомлення перед придбанням).
 *
 * Для кожного класу вкажіть номери робіт (badge без варіанта: "1", "6"…).
 * Якщо клас не вказано — показуються перші дві роботи класу.
 * У демо потрапляють усі варіанти обраних робіт.
 */
export const DEMO_WORKS: Partial<Record<Grade, string[]>> = {
  // 7: ["1", "9"],
  9: ["1", "3"],
};

const PER_GRADE = 2;

export function demoLabs(grade: Grade): LabDefinition[] {
  const groups = groupLabs(labsByGrade(grade));
  const wanted = DEMO_WORKS[grade];
  const chosen = wanted
    ? groups.filter((g) => wanted.includes(g.key))
    : groups.filter((g) => g.variants.some((v) => v.lab.Content)).slice(0, PER_GRADE);
  return chosen.flatMap((g) => g.variants.map((v) => v.lab));
}

export function demoGrades(): Grade[] {
  return gradesInUse.filter((g) => demoLabs(g).length > 0);
}
