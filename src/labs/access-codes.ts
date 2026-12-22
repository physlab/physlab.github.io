import type { Grade } from "./types";

/**
 * Налаштування доступу до сторінок.
 *
 * Ці сторінки ніде не показуються публічно — сторінка відкривається, лише
 * якщо код в адресі точно збігається з одним із наведених нижче.
 *
 * - Змініть код, щоб «перевипустити» посилання (старе одразу перестає працювати).
 * - Закоментуйте (або видаліть) рядок класу в GRADE_CODES, щоб повністю
 *   приховати клас: він зникне з оглядової сторінки, а його /grades/<код>
 *   почне повертати «не знайдено». Самі роботи лишаються в реєстрі.
 */

// /$code — оглядова сторінка «оберіть клас».
export const HOME_CODE = "4342324221";

// /nush/$code — роботи 10–12 класів НУШ (поглиблений рівень, з 1 вересня 2027 р.):
// /nush/<код> — огляд, /nush/<код>/10 | 11 | 12 — списки робіт класів.
export const NUSH_CODE = "1253840";

/** Налаштування сторінки робіт одного класу */
export type GradeAccess = {
  grade: Grade;
  /**
   * Показувати біля кожної роботи кнопку «Скачати архів» — робота
   * зберігається на комп'ютер і відкривається без сайту (index.html).
   */
  download?: boolean;
};

// /grades/$code — сторінка робіт класу. Ключ — довільний код.
// Можна писати просто номер класу (7) або об'єкт з налаштуваннями.
export const GRADE_CODES: Record<string, Grade | GradeAccess> = {
  "9484393": { grade: 7, download: false },
  "2214477": { grade: 8, download: false },
  "3391920": { grade: 9, download: true },
  "5566110": { grade: 10, download: false },
  "7788234": { grade: 11, download: false },
};

function normalize(v: Grade | GradeAccess): GradeAccess {
  return typeof v === "number" ? { grade: v } : v;
}

/** Налаштування класу за кодом з адреси, або undefined для невідомого коду */
export function accessForCode(code: string): GradeAccess | undefined {
  const v = GRADE_CODES[code];
  return v === undefined ? undefined : normalize(v);
}

/** Зворотний пошук: клас → його код (або undefined, якщо клас прихований). */
export function codeForGrade(grade: Grade): string | undefined {
  return Object.entries(GRADE_CODES).find(([, v]) => normalize(v).grade === grade)?.[0];
}
