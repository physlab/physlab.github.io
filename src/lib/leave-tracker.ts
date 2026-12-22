/**
 * Фіксація виходів зі сторінки роботи (перехід на іншу вкладку, згортання
 * браузера, перемикання на іншу програму, перехід на іншу сторінку сайту).
 *
 * Дані — окремо для кожної роботи в localStorage `physlab-leaves:<slug>`,
 * кожен запис живе 30 днів. Потрапляють у технічну інформацію PDF.
 *
 * НЕ вважаються виходом:
 *  - фокус усередині вбудованої симуляції / відео (iframe) — document.hasFocus() = true;
 *  - вибір файлу (фото), збереження PDF / DOCX — див. suspendLeaveTracking();
 *  - виходи коротші за MIN_LEAVE_MS.
 * Покликання з самої роботи (target=_blank) фіксуються окремо як «link», без попередження.
 */
import { useCallback, useEffect, useRef, useState } from "react";

export const MIN_LEAVE_MS = 3000;
/** Сторінку закрили / пішли з неї довше за цей час — це «перерва», а не вихід */
export const BREAK_MS = 30 * 60 * 1000;
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

export type LeaveKind = "leave" | "link" | "break";
export interface LeaveEvent {
  at: number;
  ms: number;
  kind: LeaveKind;
  href?: string;
}
interface Stored {
  events: LeaveEvent[];
  /** Незавершений вихід (переживає закриття / перезавантаження сторінки) */
  away?: { at: number; kind: LeaveKind; href?: string; unload?: boolean } | null;
}

function read(key: string): Stored {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { events: [] };
    const d = JSON.parse(raw) as Stored;
    const now = Date.now();
    return {
      events: (d.events ?? []).filter((e) => now - e.at < TTL_MS),
      away: d.away && now - d.away.at < TTL_MS ? d.away : null,
    };
  } catch {
    return { events: [] };
  }
}
function write(key: string, d: Stored) {
  try {
    if (!d.events.length && !d.away) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(d));
  } catch {
    /* приватний режим тощо */
  }
}

// ---- глобальне «призупинення» (вибір файлу, збереження PDF/DOCX) ----
let suspendedUntil = 0;
let suspendedUntilReturn = false;
/**
 * Наступні ms мілісекунд вихід не рахується; з untilReturn — ще й до першого
 * повернення на сторінку після цього проміжку (діалог вибору файлу / збереження).
 */
export function suspendLeaveTracking(ms = 0, untilReturn = false) {
  suspendedUntil = Math.max(suspendedUntil, Date.now() + ms);
  if (untilReturn) suspendedUntilReturn = true;
}
const isSuspended = () => suspendedUntilReturn || Date.now() < suspendedUntil;

export function formatDuration(ms: number): string {
  const s = Math.max(1, Math.round(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d) return `${d} дн ${h} год`;
  if (h) return `${h} год ${m} хв`;
  if (m) return `${m} хв ${String(sec).padStart(2, "0")} с`;
  return `${sec} с`;
}
function formatAt(at: number): string {
  const d = new Date(at);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Рядки для технічної сторінки PDF */
export function leaveTechInfo(events: LeaveEvent[], enabled = true): Record<string, string> {
  const out: Record<string, string> = {};
  if (!enabled) {
    out["Виходи зі сторінки роботи"] = "не відстежувалися (вимкнено вчителем)";
    return out;
  }
  const leaves = events.filter((e) => e.kind === "leave");
  const links = events.filter((e) => e.kind === "link");
  const breaks = events.filter((e) => e.kind === "break");
  const total = (l: LeaveEvent[]) => formatDuration(l.reduce((s, e) => s + e.ms, 0));
  out["Виходи зі сторінки роботи"] = leaves.length
    ? `${leaves.length}, загалом поза сторінкою ${total(leaves)}`
    : "не зафіксовано";
  if (leaves.length)
    out["Журнал виходів"] = leaves.map((e) => `${formatAt(e.at)} (${formatDuration(e.ms)})`).join("; ");
  if (links.length)
    out["Відкривались покликання з роботи"] = `${links.length}, загалом ${total(links)}`;
  if (breaks.length)
    out["Перерви (сторінку закривали понад 30 хв)"] = breaks
      .map((e) => `${formatAt(e.at)} (${formatDuration(e.ms)})`)
      .join("; ");
  return out;
}

export function leaveSummary(events: LeaveEvent[], enabled = true): string {
  if (!enabled) return "не відстежувалися";
  const leaves = events.filter((e) => e.kind === "leave");
  if (!leaves.length) return "не зафіксовано";
  return `${leaves.length}, загалом ${formatDuration(leaves.reduce((s, e) => s + e.ms, 0))}`;
}

/**
 * Хук для LabForm. Повертає журнал і останній завершений вихід (для toast).
 */
export function useLeaveTracker(slug: string, enabled = true) {
  const key = `physlab-leaves:${slug}`;
  const [events, setEvents] = useState<LeaveEvent[]>(() => read(key).events);
  const [last, setLast] = useState<LeaveEvent | null>(null);
  const keyRef = useRef(key);
  keyRef.current = key;

  const dismiss = useCallback(() => setLast(null), []);

  useEffect(() => {
    if (!enabled) return;
    const k = key;
    const isAway = () => document.visibilityState === "hidden" || !document.hasFocus();

    const start = (kind: LeaveKind, extra?: { href?: string; unload?: boolean }) => {
      const d = read(k);
      if (d.away) {
        if (extra?.unload && !d.away.unload) write(k, { ...d, away: { ...d.away, unload: true } });
        return;
      }
      write(k, { ...d, away: { at: Date.now(), kind, ...extra } });
    };

    const finish = () => {
      const d = read(k);
      const away = d.away;
      if (!away) return;
      const ms = Date.now() - away.at;
      let kind = away.kind;
      if (away.unload && ms >= BREAK_MS) kind = "break";
      const next: Stored = { events: d.events, away: null };
      if (ms >= MIN_LEAVE_MS) {
        const ev: LeaveEvent = { at: away.at, ms, kind, ...(away.href ? { href: away.href } : {}) };
        next.events = [...d.events, ev];
        if (kind === "leave") setLast(ev);
      }
      write(k, next);
      setEvents(next.events);
    };

    let pendingLink: string | null = null;
    let linkTimer = 0;

    const check = () => {
      if (isAway()) {
        if (pendingLink) {
          start("link", { href: pendingLink });
          pendingLink = null;
        } else if (!isSuspended()) start("leave");
      } else {
        if (Date.now() >= suspendedUntil) suspendedUntilReturn = false;
        finish();
      }
    };

    // покликання з самої роботи, що відкриваються в новій вкладці
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null;
      const a = t?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (a && (a.target === "_blank" || e.ctrlKey || e.metaKey || e.button === 1)) {
        pendingLink = a.href;
        window.clearTimeout(linkTimer);
        linkTimer = window.setTimeout(() => (pendingLink = null), 4000);
      }
    };
    const onFileClick = (e: Event) => {
      if ((e.target as HTMLInputElement)?.type === "file") suspendLeaveTracking(2000, true);
    };
    const onPageHide = () => start("leave", { unload: true });

    // повернення після закриття сторінки / переходу на іншу сторінку сайту
    const d0 = read(k);
    if (d0.away) {
      if (!d0.away.unload) write(k, { ...d0, away: { ...d0.away, unload: true } });
      if (!isAway()) finish();
    }

    // 'blur' спрацьовує й при кліку в iframe — тому перевіряємо hasFocus з затримкою
    const onBlur = () => window.setTimeout(check, 50);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", check);
    window.addEventListener("pagehide", onPageHide);
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    document.addEventListener("click", onFileClick, true);
    // кліки в iframe й повернення з іншої програми не завжди дають події
    const poll = window.setInterval(check, 1000);

    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", check);
      window.removeEventListener("pagehide", onPageHide);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
      document.removeEventListener("click", onFileClick, true);
      window.clearInterval(poll);
      window.clearTimeout(linkTimer);
      // перехід на іншу сторінку сайту в цій самій вкладці
      start("leave", { unload: true });
    };
  }, [key, enabled]);

  return { events: enabled ? events : [], last: enabled ? last : null, dismiss, enabled };
}
