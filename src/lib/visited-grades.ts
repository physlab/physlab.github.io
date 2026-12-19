import type { Grade } from "@/labs/types";
import { accessForCode } from "@/labs/access-codes";

/**
 * Сторінки класів, які відкривали в цьому браузері (код → клас).
 * Головна сторінка не має покликань на класи (доступ продається окремо),
 * але якщо людина вже відкривала сторінку свого класу, на головній
 * з'являється кнопка повернення саме до неї.
 */
const KEY = "physlab-visited-grades";

export function rememberGradeCode(code: string, grade: Grade) {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, Grade>;
    all[code] = grade;
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

/** Відвідані класи, коди яких досі дійсні (застарілі коди відкидаються) */
export function visitedGrades(): { code: string; grade: Grade }[] {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, Grade>;
    const valid = Object.entries(all)
      .map(([code]) => ({ code, access: accessForCode(code) }))
      .filter((v): v is { code: string; access: NonNullable<typeof v.access> } => Boolean(v.access))
      .map((v) => ({ code: v.code, grade: v.access.grade }));
    if (valid.length !== Object.keys(all).length) {
      localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(valid.map((v) => [v.code, v.grade]))));
    }
    return valid.sort((a, b) => a.grade - b.grade);
  } catch {
    return [];
  }
}
