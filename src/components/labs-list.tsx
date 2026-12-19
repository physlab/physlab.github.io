import { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  Loader2,
} from "lucide-react";
import { isAvailable, type Grade, type LabDefinition } from "@/labs/types";
import { groupLabs, type LabVariant } from "@/labs/groups";
import { VariantIcon } from "@/components/lab/variant-icon";
import { GRAPH_MODES, type GraphMode } from "@/components/lab/graph-task";
import { OOP_LEVELS, parseOopLevel, type OopLevel } from "@/components/lab/oop-context";

/**
 * Список робіт одного класу: рядок на роботу, варіанти (з приладами, за
 * відео, симуляція…) розгортаються всередині. Для кожного варіанта:
 *  - відкрити в новій вкладці / скопіювати покликання для учнів;
 *  - якщо в роботі є графік (graph: true) — вибрати режим графіка
 *    (авто / вручну / фото), він вшивається в покликання;
 *  - якщо для класу дозволено (access-codes.ts → download) — скачати архів.
 */

type GradeTheme = {
  badge: string;
  soft: string;
  hoverSoft: string;
  text: string;
  border: string;
};

const gradeThemes: Record<Grade, GradeTheme> = {
  7: { badge: "bg-grade-7", soft: "bg-grade-7/8", hoverSoft: "hover:bg-grade-7/10", text: "text-grade-7", border: "border-grade-7/30" },
  8: { badge: "bg-grade-8", soft: "bg-grade-8/8", hoverSoft: "hover:bg-grade-8/10", text: "text-grade-8", border: "border-grade-8/30" },
  9: { badge: "bg-grade-9", soft: "bg-grade-9/8", hoverSoft: "hover:bg-grade-9/10", text: "text-grade-9", border: "border-grade-9/30" },
  10: { badge: "bg-grade-10", soft: "bg-grade-10/8", hoverSoft: "hover:bg-grade-10/10", text: "text-grade-10", border: "border-grade-10/30" },
  11: { badge: "bg-grade-11", soft: "bg-grade-11/8", hoverSoft: "hover:bg-grade-11/10", text: "text-grade-11", border: "border-grade-11/30" },
};

export function labHref(slug: string, mode: GraphMode = "auto", oop: OopLevel = 0, extra?: string): string {
  const base = import.meta.env.BASE_URL ?? "/";
  const q = new URLSearchParams();
  if (mode !== "auto") q.set("graph", mode);
  if (oop) q.set("oop", String(oop));
  if (extra) q.set(extra, "1");
  const qs = q.toString();
  return `${base}labs/${slug}${qs ? `?${qs}` : ""}`;
}

function absoluteHref(slug: string, mode: GraphMode, oop: OopLevel): string {
  if (typeof window === "undefined") return labHref(slug, mode, oop);
  return new URL(labHref(slug, mode, oop), window.location.origin).toString();
}

/** Рівень ООП, обраний учителем для варіанта (запам'ятовується в браузері) */
function useOopChoice(slug: string): [OopLevel, (l: OopLevel) => void] {
  const key = `physlab-oop:${slug}`;
  const [level, setLevel] = useState<OopLevel>(0);
  useEffect(() => {
    try {
      setLevel(parseOopLevel(localStorage.getItem(key)));
    } catch {
      /* ignore */
    }
  }, [key]);
  const update = (l: OopLevel) => {
    setLevel(l);
    try {
      localStorage.setItem(key, String(l));
    } catch {
      /* ignore */
    }
  };
  return [level, update];
}

function OopSelect({ level, onChange }: { level: OopLevel; onChange: (l: OopLevel) => void }) {
  return (
    <label
      title="Адаптований варіант для учня з ООП (рівень підтримки)"
      className={`inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border px-2 text-xs font-semibold ${
        level ? "border-accent bg-accent/10 text-foreground" : "border-border bg-card text-muted-foreground"
      }`}
    >
      ООП
      <select
        value={level}
        onChange={(e) => onChange(parseOopLevel(e.target.value))}
        aria-label="Рівень підтримки ООП"
        className="cursor-pointer bg-transparent text-xs font-bold outline-none"
      >
        {OOP_LEVELS.map((l) => (
          <option key={l.id} value={l.id}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Режим графіка, обраний учителем для роботи (запам'ятовується в браузері) */
function useGraphModeChoice(slug: string): [GraphMode, (m: GraphMode) => void] {
  const key = `physlab-graph-mode:${slug}`;
  const [mode, setMode] = useState<GraphMode>("auto");
  useEffect(() => {
    try {
      const v = localStorage.getItem(key);
      if (v === "manual" || v === "photo") setMode(v);
    } catch {
      /* ignore */
    }
  }, [key]);
  const update = (m: GraphMode) => {
    setMode(m);
    try {
      localStorage.setItem(key, m);
    } catch {
      /* ignore */
    }
  };
  return [mode, update];
}

const iconBtn =
  "flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40";

function CopyLinkButton({ url, theme }: { url: string; theme: GradeTheme }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const area = document.createElement("textarea");
      area.value = url;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  const label = copied ? "Покликання скопійовано" : "Скопіювати покликання для учнів";
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      title={label}
      className={`${iconBtn} ${copied ? `${theme.text} ${theme.border}` : ""}`}
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
    </button>
  );
}

function DownloadButton({ lab, mode, oop }: { lab: LabDefinition; mode: GraphMode; oop: OopLevel }) {
  const [state, setState] = useState<{ busy: boolean; text?: string; error?: string }>({ busy: false });
  const run = async () => {
    setState({ busy: true });
    try {
      const { downloadLabArchive } = await import("@/lib/download-lab");
      await downloadLabArchive(lab, mode, (text) => setState({ busy: true, text }), oop);
      setState({ busy: false });
    } catch (e) {
      setState({ busy: false, error: e instanceof Error ? e.message : "Не вдалося створити архів" });
    }
  };
  const title = state.error ?? state.text ?? "Скачати роботу архівом (відкривається без сайту)";
  return (
    <button
      type="button"
      onClick={run}
      disabled={state.busy}
      aria-label={title}
      title={title}
      className={`${iconBtn} ${state.error ? "border-destructive text-destructive" : ""}`}
    >
      {state.busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
    </button>
  );
}

/** Перемикач режиму графіка: Авто / Вручну / Фото */
function GraphModeSwitch({
  mode,
  onChange,
  theme,
}: {
  mode: GraphMode;
  onChange: (m: GraphMode) => void;
  theme: GradeTheme;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Режим побудови графіка"
      className="inline-flex shrink-0 rounded-lg border border-border bg-card p-0.5"
    >
      {GRAPH_MODES.map((m) => (
        <button
          key={m.id}
          type="button"
          role="radio"
          aria-checked={mode === m.id}
          title={m.label}
          onClick={() => onChange(m.id)}
          className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
            mode === m.id ? `${theme.badge} text-white shadow-sm` : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {m.short}
        </button>
      ))}
    </div>
  );
}

/** Рядок одного варіанта (або єдиної роботи) з усіма діями */
function LabRow({
  lab,
  theme,
  download,
  children,
  className = "",
}: {
  lab: LabDefinition;
  theme: GradeTheme;
  download: boolean;
  /** Ліва частина рядка (назва/значок) — вміст посилання */
  children: React.ReactNode;
  className?: string;
}) {
  const available = isAvailable(lab);
  const [mode, setMode] = useGraphModeChoice(lab.slug);
  const [oop, setOop] = useOopChoice(lab.slug);
  const href = labHref(lab.slug, mode, oop);

  if (!available) {
    return (
      <div className={`flex items-center gap-2 text-muted-foreground ${className}`} title="Робота ще переноситься">
        <div className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2">{children}</div>
        <span className="px-3 text-xs uppercase tracking-wide">скоро</span>
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-1.5 ${className}`}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`group flex min-w-0 flex-[1_1_14rem] items-center gap-2.5 rounded-lg px-3 py-2 text-foreground transition ${theme.hoverSoft}`}
      >
        {children}
        <ExternalLink className="size-3.5 shrink-0 text-muted-foreground transition group-hover:text-foreground" />
      </a>
      <div className="ml-auto flex items-center gap-1.5 pr-1">
        {lab.graph && oop < 4 && <GraphModeSwitch mode={mode} onChange={setMode} theme={theme} />}
        <OopSelect level={oop} onChange={setOop} />
        <CopyLinkButton url={absoluteHref(lab.slug, mode, oop)} theme={theme} />
        <a
          href={labHref(lab.slug, mode, oop, "docx")}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Скачати бланк DOCX для друку"
          title="Скачати бланк DOCX для друку"
          className={iconBtn}
        >
          <FileDown className="size-4" />
        </a>
        {download && <DownloadButton lab={lab} mode={mode} oop={oop} />}
      </div>
    </div>
  );
}

function VariantRow({ variant, theme, download }: { variant: LabVariant; theme: GradeTheme; download: boolean }) {
  return (
    <li>
      <LabRow lab={variant.lab} theme={theme} download={download}>
        <span className={`shrink-0 ${isAvailable(variant.lab) ? theme.text : ""}`}>
          <VariantIcon kind={variant.kind} />
        </span>
        <span className="min-w-0 flex-1 text-sm leading-snug">
          <span className="font-semibold">Варіант {variant.index}</span>
          <span className="text-muted-foreground"> · </span>
          {variant.kind}
        </span>
      </LabRow>
    </li>
  );
}

function variantsWord(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "варіант";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "варіанти";
  return "варіантів";
}

export function LabsList({
  labs,
  grade,
  dense = false,
  download = false,
}: {
  labs: LabDefinition[];
  grade?: Grade;
  /** Компактний режим для вузьких карток класів на оглядовій сторінці */
  dense?: boolean;
  /** Показувати кнопку «Скачати архів» (налаштування класу в access-codes.ts) */
  download?: boolean;
}) {
  const groups = groupLabs(labs);
  const theme = gradeThemes[grade ?? labs[0]?.grade ?? 7];
  const [openKey, setOpenKey] = useState<string | null>(null);

  return (
    <ul className="space-y-2">
      {groups.map((group) => {
        const single = group.variants.length === 1;
        const first = group.variants[0]!;
        const open = openKey === group.key;
        const anyAvailable = group.variants.some((v) => isAvailable(v.lab));
        const hasGraph = group.variants.some((v) => v.lab.graph);

        const badge = (
          <span
            className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white ${
              anyAvailable ? theme.badge : "bg-muted-foreground/30"
            }`}
          >
            {group.badge}
          </span>
        );
        const title = (
          <span className="min-w-0 flex-1 break-words text-sm font-medium leading-snug">{group.title}</span>
        );

        return (
          <li
            key={group.key}
            className={`overflow-hidden rounded-xl border transition ${
              open ? `${theme.border} ${theme.soft}` : "border-transparent bg-surface"
            }`}
          >
            {single ? (
              <LabRow lab={first.lab} theme={theme} download={download} className="py-0.5">
                {badge}
                {title}
              </LabRow>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setOpenKey(open ? null : group.key)}
                  aria-expanded={open}
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-foreground transition hover:opacity-90"
                >
                  {badge}
                  {title}
                  {!dense && hasGraph && (
                    <span className="hidden shrink-0 rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground sm:inline">
                      графік
                    </span>
                  )}
                  {!dense && (
                    <span className={`hidden shrink-0 rounded-full px-2 py-0.5 text-xs font-medium sm:inline ${theme.text} ${theme.soft}`}>
                      {group.variants.length} {variantsWord(group.variants.length)}
                    </span>
                  )}
                  <ChevronDown
                    className={`size-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
                  />
                </button>

                {open && (
                  <ul className="space-y-1 border-t border-border/60 px-1.5 py-2">
                    {group.variants.map((variant) => (
                      <VariantRow key={variant.lab.slug} variant={variant} theme={theme} download={download} />
                    ))}
                  </ul>
                )}
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
