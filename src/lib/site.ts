/**
 * Адреси сторінок сайту. В офлайн-версії роботи (скачаний архів) сторінки
 * інструкції немає поруч, тому посилання ведуть на сайт в інтернеті.
 */
export const PUBLIC_SITE_URL = "https://physlab.github.io/";

/** Покликання на крамницю, де купується доступ до робіт */
export const SHOP_URL =
  "https://e-kramnytsia.github.io/#/catalog?tag=%D0%A4%D1%96%D0%B7%D0%B8%D0%BA%D0%B0";

declare global {
  interface Window {
    __PHYSLAB_OFFLINE__?: { slug: string; graph?: string; oop?: number; track?: 1; voice?: 0 };
  }
}

export function isOffline(): boolean {
  return typeof window !== "undefined" && Boolean(window.__PHYSLAB_OFFLINE__);
}

/** Повна адреса сторінки сайту, напр. sitePath("instrukciya") */
export function sitePath(path: string): string {
  const clean = path.replace(/^\//, "");
  if (isOffline()) return PUBLIC_SITE_URL + clean;
  return (import.meta.env.BASE_URL ?? "/") + clean;
}

export const INSTRUCTION_PATH = "instrukciya";
