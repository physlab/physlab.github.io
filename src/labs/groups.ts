import type { LabDefinition } from "./types";

/**
 * Одна лабораторна робота у списку класу може мати кілька варіантів
 * виконання (з приладами, за відео, симуляція). У реєстрі вони існують як
 * окремі файли з badge на кшталт "6.1", "6.2", "6.3".
 *
 * Тут вони збираються у групи за цілою частиною badge, щоб у списку класу
 * показувалися саме роботи (1–10), а варіанти розгорталися по клацанню.
 * Номер варіанта рахується з порядку badge, тож у назвах його писати не треба.
 */
export type LabGroup = {
  /** Ціла частина badge, напр. "6" (або сам badge, якщо він не числовий) */
  key: string;
  /** Номер роботи для значка у списку */
  badge: string;
  /** Назва роботи (без варіанта) */
  title: string;
  variants: LabVariant[];
};

export type LabVariant = {
  lab: LabDefinition;
  /** Порядковий номер варіанта в межах роботи: 1, 2, 3… */
  index: number;
  /** Спосіб виконання: "За відео", "Симуляція PhET"… */
  kind: string;
  /** Повний підпис: "Варіант 2 · За відео" */
  label: string;
};

export const DEFAULT_VARIANT_KIND = "З приладами";

// Старий формат назв: "Назва. Варіант 3 (симуляція)" — підтримуємо, щоб
// роботи, додані за старим зразком, теж виглядали охайно.
const LEGACY_VARIANT_RE = /\.\s*Варіант\s*\d+\s*\(([^)]*)\)\s*$/u;

/** Назва роботи без хвоста старого формату */
export function baseTitle(lab: LabDefinition): string {
  return lab.title.replace(LEGACY_VARIANT_RE, "").trim();
}

/** Спосіб виконання варіанта (з поля variant або зі старого хвоста назви) */
export function variantKind(lab: LabDefinition): string {
  if (lab.variant) return lab.variant;
  const m = lab.title.match(LEGACY_VARIANT_RE);
  if (m) {
    const raw = m[1]!.trim();
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }
  return DEFAULT_VARIANT_KIND;
}

/** "6.2" -> "6"; "🔬" -> "🔬" */
function groupKey(badge: string): string {
  const [head] = badge.split(".");
  return (head ?? badge).trim() || badge;
}

function variantOrder(badge: string): number {
  const tail = Number(badge.split(".")[1]);
  return Number.isFinite(tail) ? tail : 0;
}

export function groupLabs(labs: LabDefinition[]): LabGroup[] {
  const buckets = new Map<string, LabDefinition[]>();
  for (const lab of labs) {
    const key = groupKey(lab.badge);
    const list = buckets.get(key) ?? [];
    list.push(lab);
    buckets.set(key, list);
  }

  return [...buckets.entries()].map(([key, all]) => {
    // Заготовка «скоро» (без Content) з тим самим номером, що й готова робота,
    // — це залишок старого файлу: не показуємо її й не беремо її назву.
    const ready = all.filter((l) => l.Content);
    const list = ready.length ? ready : all;
    if (import.meta.env?.DEV) {
      const titles = new Set(list.map(baseTitle));
      if (titles.size > 1 || ready.length !== all.length)
        console.warn(
          `[PhysLabs] Робота № ${key} (${list[0]!.grade} клас): різні назви або зайва заготовка —`,
          all.map((l) => `${l.slug}: «${baseTitle(l)}»${l.Content ? "" : " (без Content)"}`),
        );
    }
    const sorted = [...list].sort(
      (a, b) => variantOrder(a.badge) - variantOrder(b.badge),
    );
    const variants = sorted.map((lab, i) => {
      const kind = variantKind(lab);
      return { lab, index: i + 1, kind, label: `Варіант ${i + 1} · ${kind}` };
    });
    // Назва роботи — найкоротша з назв варіантів
    const title = sorted
      .map(baseTitle)
      .reduce((a, b) => (b.length < a.length ? b : a));
    return { key, badge: key, title, variants };
  });
}

/** Кількість робіт у класі (варіанти однієї роботи рахуються один раз) */
export function labCount(labs: LabDefinition[]): number {
  return groupLabs(labs).length;
}
