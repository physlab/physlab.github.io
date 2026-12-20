import { useEffect, useState } from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import { useOopLevel } from "./oop-context";
import type { LabDefinition, LabSource } from "@/labs/types";
import { GRADE_SOURCES, describeEmbed } from "@/labs/sources";

/**
 * Блок «Джерела» внизу роботи — для дотримання академічної доброчесності.
 *
 * Складається з трьох частин (без дублікатів):
 *  1) джерела класу з labs/sources.ts (підручник);
 *  2) поле sources у файлі роботи;
 *  3) усе, що вбудовано на сторінку: відео YouTube, симуляції PhET,
 *     Tinkercad тощо — знаходиться автоматично після відображення сторінки.
 * Для відео YouTube назва й канал підтягуються з мережі, якщо вона є.
 */
export function LabSources({ lab }: { lab: LabDefinition }) {
  const [auto, setAuto] = useState<LabSource[]>([]);
  // Для учнів з ООП джерела згорнуті в спойлер (у PDF друкуються повністю)
  const oop = useOopLevel();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Чекаємо, поки відрендеряться iframe-и всередині роботи
    const timer = window.setTimeout(() => {
      const root = document.querySelector("[data-lab-content]");
      if (!root) return;
      const urls = new Set<string>();
      root.querySelectorAll<HTMLIFrameElement>("iframe[src]").forEach((f) => urls.add(f.src));
      root.querySelectorAll<HTMLAnchorElement>("a[href^='http']").forEach((a) => urls.add(a.href));
      root.querySelectorAll<HTMLSourceElement>("video[src], video source[src]").forEach((v) => urls.add(v.src));
      const found: LabSource[] = [];
      urls.forEach((u) => {
        const d = describeEmbed(u);
        if (d) found.push(d);
      });
      setAuto(found);
      found.forEach((src, i) => {
        if (src.url?.includes("youtube.com/watch")) {
          fetchVideoInfo(src.url).then((info) => {
            if (!info) return;
            setAuto((prev) =>
              prev.map((p, j) =>
                j === i ? { ...p, title: `«${info.title}» (відео YouTube)`, author: `канал «${info.author}»` } : p,
              ),
            );
          });
        }
      });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [lab.slug]);

  const all = dedupe([...(GRADE_SOURCES[lab.grade] ?? []), ...(lab.sources ?? []), ...auto]);
  if (!all.length) return null;

  const collapsed = oop > 0 && !open;
  const list = (
    <>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-foreground marker:text-muted-foreground">
        {all.map((s, i) => (
          <li key={`${s.url ?? s.title}-${i}`} className="break-words">
            {s.title}
            {s.author && <>. {s.author}</>}
            {s.license && <>. Ліцензія {s.license}</>}
            {s.url && (
              <>
                . URL:{" "}
                <a href={s.url} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2 [overflow-wrap:anywhere]">
                  {s.url}
                </a>
              </>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-xs text-muted-foreground">
        Матеріали сторонніх авторів використано з навчальною метою з покликанням на джерело.
      </p>
    </>
  );

  if (oop > 0) {
    return (
      <section className="rounded-3xl border border-border bg-card p-4 shadow-card sm:p-6">
        <h2 className="text-lg font-semibold text-foreground sm:text-xl">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="lab-sources-body"
            className="flex w-full items-center gap-2 text-left"
          >
            <BookOpen className="size-5 shrink-0 text-accent" aria-hidden />
            <span className="flex-1">
              Джерела
              <span className="pdf-hide block text-xs font-normal text-muted-foreground">
                {open ? "Натисніть, щоб згорнути" : `Натисніть, щоб відкрити (${all.length})`}
              </span>
            </span>
            <ChevronDown
              aria-hidden
              className={`pdf-hide size-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
        </h2>
        {/* У PDF спойлер розкривається (див. lab-form.tsx, data-spoiler-body) */}
        <div id="lab-sources-body" data-spoiler-body className={collapsed ? "hidden" : ""}>
          {list}
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-border bg-card p-4 shadow-card sm:p-8">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground sm:text-xl">
        <BookOpen className="size-5 text-accent" aria-hidden />
        Джерела
      </h2>
      {list}
    </section>
  );
}

function dedupe(list: LabSource[]): LabSource[] {
  const seen = new Set<string>();
  return list.filter((s) => {
    const key = (s.url ?? s.title).replace(/[?#].*$/, "").replace(/\/$/, "");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

type VideoInfo = { title: string; author: string };

async function fetchVideoInfo(url: string): Promise<VideoInfo | null> {
  const key = `physlab-oembed:${url}`;
  try {
    const cached = sessionStorage.getItem(key);
    if (cached) return JSON.parse(cached) as VideoInfo;
  } catch {
    /* ignore */
  }
  try {
    const ctrl = new AbortController();
    const t = window.setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(url)}`, { signal: ctrl.signal });
    window.clearTimeout(t);
    const data = (await res.json()) as { title?: string; author_name?: string };
    if (!data.title) return null;
    const info = { title: data.title, author: data.author_name ?? "невідомий автор" };
    try {
      sessionStorage.setItem(key, JSON.stringify(info));
    } catch {
      /* ignore */
    }
    return info;
  } catch {
    return null;
  }
}
