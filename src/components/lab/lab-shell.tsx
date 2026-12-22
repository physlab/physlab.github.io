import { suspendLeaveTracking } from "@/lib/leave-tracker";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { FileDown, HelpCircle, Loader2, Maximize2 } from "lucide-react";
import type { AvailableLabDefinition } from "@/labs/types";
import { baseTitle } from "@/labs/groups";
import { gradeKicker } from "@/labs/grade-labels";
import { VariantIcon } from "@/components/lab/variant-icon";
import { ThemeMenu } from "@/components/site/theme-menu";
import { LowVisionButton } from "@/components/site/low-vision-button";
import { GraphModeToggle, VoiceToggle, useLabOptions } from "@/components/lab/lab-options";
import { NUSH_PROGRAM, nushEntry } from "@/labs/nush-program";
import { GlobalElecDefs } from "@/components/lab/elec/parts";
import { useOopLevel } from "./oop-context";
import { ReadAloud } from "./oop-tools";
import { INSTRUCTION_PATH, sitePath } from "@/lib/site";

/** Поточна робота — доступна всередині бланку (джерела, підказки, PDF) */
const LabContext = createContext<AvailableLabDefinition | null>(null);
export function useCurrentLab() {
  return useContext(LabContext);
}

export type VariantBadge = { index: number; total: number; kind: string };

export function LabShell({
  lab,
  variant,
  children,
}: {
  lab: AvailableLabDefinition;
  /** Номер варіанта та спосіб виконання (рахує registry.variantInfo) */
  variant: VariantBadge;
  children: ReactNode;
}) {
  const { nush } = useLabOptions();
  const ne = nushEntry(nush ?? lab.nush);
  const title = ne?.title ?? baseTitle(lab);

  return (
    <LabContext.Provider value={lab}>
      <div className="min-h-screen bg-background">
        <GlobalElecDefs />
        <header className="relative overflow-hidden bg-gradient-hero pb-14 sm:pb-16">
          <div className="bg-grid-paper pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
          <div
            data-html2canvas-ignore
            className="relative mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 pt-4"
          >
            <span className="inline-flex items-center gap-2 font-display text-sm font-semibold tracking-wide opacity-90">
              <span className="flex size-7 items-center justify-center rounded-lg bg-white/15 text-xs font-bold">Ф</span>
              PhysLabs
            </span>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <a
                href={sitePath(INSTRUCTION_PATH)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-2 rounded-full border border-current/25 bg-white/10 px-3 text-sm font-medium backdrop-blur transition hover:bg-white/20"
              >
                <HelpCircle className="size-4" />
                <span className="hidden min-[420px]:inline">Як виконувати?</span>
              </a>
              <VoiceToggle />
              <GraphModeToggle enabled={!!lab.graph} />
              <LowVisionButton />
              <DocxButton lab={lab} variantLabel={variant.total > 1 ? `Варіант ${variant.index} — ${variant.kind}` : ""} />
              <ThemeMenu />
            </div>
          </div>

          <div className="relative mx-auto max-w-4xl px-4">
            <div className="mt-8 flex flex-wrap items-center gap-2 sm:mt-10">
              <p data-docx-kicker className="font-display text-xs font-semibold uppercase tracking-[0.2em] opacity-75 sm:text-sm">
                {ne ? `Лабораторна робота № ${ne.n} · ${ne.grade} клас (НУШ)` : `${gradeKicker(lab.grade, lab.badge)} ${lab.number} · ${lab.grade} клас`}
              </p>
              <OopChip />
              {variant.total > 1 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur sm:text-sm">
                  <VariantIcon kind={variant.kind} className="size-3.5" />
                  Варіант {variant.index} · {variant.kind}
                </span>
              )}
            </div>
            <h1 className="mt-3 text-[1.7rem] font-bold leading-tight [overflow-wrap:anywhere] sm:text-4xl sm:leading-[1.15]">
              {title}
            </h1>
            {ne && (
              <p data-docx-program className="mt-2 text-xs leading-relaxed opacity-75 sm:text-sm" title={NUSH_PROGRAM.full}>
                Поглиблений рівень · {NUSH_PROGRAM.short} (авт. {NUSH_PROGRAM.authors}; {NUSH_PROGRAM.order})
              </p>
            )}
            <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-sm">
                <dt className="text-xs font-semibold uppercase tracking-wider opacity-70">Мета</dt>
                <dd data-docx-meta="Мета" className="mt-1.5 leading-relaxed opacity-95">{lab.goal}</dd>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-sm">
                <dt className="text-xs font-semibold uppercase tracking-wider opacity-70">Обладнання</dt>
                <dd data-docx-meta="Обладнання" className="mt-1.5 leading-relaxed opacity-95">{lab.equipment}</dd>
              </div>
            </dl>
          </div>
        </header>

        <main
          data-lab-content
          className="relative mx-auto -mt-8 max-w-4xl space-y-5 px-3 pb-20 sm:space-y-8 sm:px-4"
        >
          {children}
        </main>
      </div>
    </LabContext.Provider>
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const oop = useOopLevel();
  const ref = useRef<HTMLElement>(null);
  // ООП, рівні 4–5: творче завдання не показуємо
  if (oop >= 4 && /творч/i.test(title)) return null;
  return (
    <section ref={ref} className="lab-section space-y-4 rounded-3xl border border-border bg-card p-4 shadow-card sm:p-8">
      <h2 className="flex items-center gap-3 text-lg font-semibold text-foreground sm:text-2xl">
        <span className="h-6 w-1.5 shrink-0 rounded-full bg-gradient-accent" aria-hidden />
        {title}
        {oop > 0 && <ReadAloud targetRef={ref} />}
      </h2>
      <div className="space-y-4 text-[0.95rem] leading-relaxed text-foreground sm:text-base">
        {children}
      </div>
    </section>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border-l-4 border-accent bg-surface px-4 py-3 text-sm italic text-muted-foreground">
      {children}
    </p>
  );
}

export function Figure({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={`h-auto rounded-xl border-border bg-white ${className ?? "max-w-full"}`}
    />
  );
}

/**
 * Вбудована симуляція. На телефоні вікно вище (портретне), а кнопка
 * «На весь екран» відкриває її повністю — так з PhET зручно працювати.
 */
export function Simulation({ src, title }: { src: string; title: string }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  const fullscreen = () => {
    const el = boxRef.current as (HTMLElement & { webkitRequestFullscreen?: () => void }) | null;
    if (!el) return;
    // iOS Safari не вміє fullscreen для div — там відкриваємо в новій вкладці
    if (el.requestFullscreen) el.requestFullscreen().catch(() => window.open(src, "_blank"));
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else window.open(src, "_blank");
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <a
          href={src}
          target="_blank"
          rel="noreferrer"
          className="min-w-0 break-all text-sm font-medium text-accent underline underline-offset-4"
        >
          {src}
        </a>
        <button
          type="button"
          onClick={fullscreen}
          className="pdf-hide inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted"
        >
          <Maximize2 className="size-3.5" /> На весь екран
        </button>
      </div>
      <div ref={boxRef} className="overflow-hidden rounded-2xl border border-border bg-surface">
        <iframe
          ref={frameRef}
          src={src}
          title={title}
          allowFullScreen
          className="aspect-[3/4] h-full w-full sm:aspect-[4/3]"
          loading="lazy"
        />
      </div>
    </div>
  );
}

/**
 * «Бланк для друку»: скачує роботу у DOCX (див. lib/export-docx.ts).
 * Покликання з ?docx=1 (кнопка в списку робіт учителя) запускає скачування
 * автоматично після відкриття сторінки.
 */
function DocxButton({ lab, variantLabel }: { lab: AvailableLabDefinition; variantLabel: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      suspendLeaveTracking(8000, true);
      const { exportLabDocx } = await import("@/lib/export-docx");
      await exportLabDocx(lab, variantLabel);
    } catch (e) {
      console.error(e);
      setError("Не вдалося сформувати DOCX");
    } finally {
      setBusy(false);
    }
  };

  // ?docx=1 — автоматичне скачування (кнопка в списку робіт учителя).
  // Параметр прибираємо з адреси лише після запуску, щоб подвійний
  // виклик ефекту (StrictMode) не «з'їв» його.
  const autoStarted = useRef(false);
  useEffect(() => {
    if (autoStarted.current) return;
    if (new URLSearchParams(window.location.search).get("docx") !== "1") return;
    const t = window.setTimeout(() => {
      autoStarted.current = true;
      const params = new URLSearchParams(window.location.search);
      params.delete("docx");
      const q = params.toString();
      window.history.replaceState(window.history.state, "", window.location.pathname + (q ? `?${q}` : "") + window.location.hash);
      void run();
    }, 1500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const label = error ?? (busy ? "Формуємо бланк…" : "Скачати бланк DOCX для друку");
  return (
    <button
      type="button"
      onClick={run}
      disabled={busy}
      title={label}
      aria-label={label}
      className="inline-flex h-9 items-center gap-2 rounded-full border border-current/25 bg-white/10 px-3 text-sm font-medium backdrop-blur transition hover:bg-white/20 disabled:opacity-70"
    >
      {busy ? <Loader2 className="size-4 animate-spin" /> : <FileDown className="size-4" />}
      <span className="hidden sm:inline">{busy ? "Формуємо…" : "Бланк DOCX"}</span>
    </button>
  );
}

function OopChip() {
  const oop = useOopLevel();
  if (!oop) return null;
  return (
    <span className="inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[oklch(0.3_0.08_250)] sm:text-sm">
      ООП · рівень {oop}
    </span>
  );
}
