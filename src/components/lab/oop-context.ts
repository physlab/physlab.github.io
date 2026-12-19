import { createContext, useContext } from "react";

/**
 * Рівень підтримки учня з ООП (особливими освітніми потребами):
 * 0 — звичайний варіант; 3, 4, 5 — адаптований варіант відповідного рівня.
 * Обирає вчитель у списку робіт; передається в покликанні: ?oop=4.
 *
 * Що змінюється автоматично (для всіх робіт):
 *   3+ : більший шрифт, кнопки «Прочитати вголос», екранна клавіатура для
 *        чисел, підказки без штрафної позначки, позначка рівня в PDF;
 *   4+ : покроковий режим (один розділ на екрані), творче завдання
 *        приховане, графік — лише автопобудова;
 *   5  : ще більший шрифт і інтервали.
 * Додатково в роботі можна описати адаптовані завдання — див. oop.tsx
 * (<OopOnly>, <OopHide>, <Choice>, <WordBank>, <OrderSteps>).
 */
export type OopLevel = 0 | 3 | 4 | 5;

export function parseOopLevel(v: unknown): OopLevel {
  const n = Number(v);
  return n === 3 || n === 4 || n === 5 ? n : 0;
}

const OopContext = createContext<OopLevel>(0);
export const OopProvider = OopContext.Provider;
export function useOopLevel(): OopLevel {
  return useContext(OopContext);
}

export const OOP_LEVELS: { id: OopLevel; label: string }[] = [
  { id: 0, label: "—" },
  { id: 3, label: "3" },
  { id: 4, label: "4" },
  { id: 5, label: "5" },
];
