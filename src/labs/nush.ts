import type { LabDefinition } from "./types";
import { labs } from "./registry";
import { NUSH, nushTheme, type NushGrade } from "./nush-program";

export * from "./nush-program";

const head = (badge: string) => (badge.split(".")[0] ?? badge).trim();
const sub = (badge: string) => badge.split(".")[1];

/**
 * Список робіт класу НУШ у форматі звичайного списку: кожен варіант — копія
 * опису роботи з номером і назвою за програмою та міткою `nush` (вона потрапляє в покликання).
 */
export function nushLabs(g: NushGrade): LabDefinition[] {
  const out: LabDefinition[] = [];
  for (const e of NUSH[g]) {
    const tag = `${g}.${e.n}`;
    const src = e.from
      ? labs.filter((l) => !l.nush && l.grade === e.from!.grade && head(l.badge) === e.from!.badge)
      : labs.filter((l) => l.nush === tag);
    src.forEach((l, i) =>
      out.push({ ...l, badge: `${e.n}.${sub(l.badge) ?? i + 1}`, title: e.title, nush: tag, grade: nushTheme(g) }),
    );
    if (!src.length) out.push({ slug: `nush-${g}-${e.n}`, grade: nushTheme(g), badge: String(e.n), title: e.title, nush: tag });
  }
  return out;
}

