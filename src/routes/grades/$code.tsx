import { createFileRoute, notFound } from "@tanstack/react-router";
import { labsByGrade } from "@/labs/registry";
import { gradeCaption } from "@/labs/grade-labels";
import { labCount } from "@/labs/groups";
import { accessForCode } from "@/labs/access-codes";
import { LabsList } from "@/components/labs-list";
import { ThemeMenu } from "@/components/site/theme-menu";
import { LinkSettingsButton } from "@/components/site/link-settings-button";
import { INSTRUCTION_PATH, sitePath } from "@/lib/site";
import { Copy, Download, HelpCircle, LineChart } from "lucide-react";
import { useEffect } from "react";
import { rememberGradeCode } from "@/lib/visited-grades";

export const Route = createFileRoute("/grades/$code")({
  loader: ({ params }) => {
    const access = accessForCode(params.code);
    // Невідомий код або клас, прибраний з access-codes.ts — 404,
    // тож старе чи вгадане посилання нічого не розкриває.
    if (!access) {
      throw notFound();
    }
    return {
      grade: access.grade,
      download: Boolean(access.download),
      labs: labsByGrade(access.grade),
    };
  },
  head: ({ loaderData }) => ({
    meta: [
      ...(loaderData
        ? [{ title: `${loaderData.grade} клас — лабораторні роботи з фізики` }]
        : []),
      // Not meant to be crawled/indexed — the whole point is that it's
      // only reachable if you already have the exact link.
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: GradePage,
  notFoundComponent: GradeNotFound,
});

function GradePage() {
  const { grade, labs, download } = Route.useLoaderData();
  const { code } = Route.useParams();
  // Запам'ятовуємо код: з головної можна буде повернутися саме сюди
  useEffect(() => rememberGradeCode(code, grade), [code, grade]);
  const hasGraphs = labs.some((l) => l.graph);

  return (
    <div className="min-h-screen bg-background">
      <header className="relative overflow-hidden bg-gradient-hero pb-20">
        <div className="bg-grid-paper pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
        <div className="relative mx-auto flex max-w-3xl items-center justify-between px-4 pt-4">
          <a
            href={import.meta.env.BASE_URL}
            title="На головну"
            className="inline-flex items-center gap-2 font-display text-sm font-semibold opacity-90 transition hover:opacity-100"
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-white/15 text-xs font-bold">Ф</span>
            PhysLabs
          </a>
          <div className="flex items-center gap-2">
            <a
              href={sitePath(INSTRUCTION_PATH)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-current/25 bg-white/10 px-3 text-sm font-medium backdrop-blur transition hover:bg-white/20"
            >
              <HelpCircle className="size-4" />
              <span className="hidden sm:inline">Інструкція</span>
            </a>
            <LinkSettingsButton sampleSlug={labs.find((l) => l.Content)?.slug} graphSlug={labs.find((l) => l.Content && l.graph)?.slug} />
            <ThemeMenu />
          </div>
        </div>
        <div className="relative mx-auto max-w-3xl px-4 pt-12">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.25em] opacity-70">
            Фізика
          </p>
          <h1 className="mt-2 text-4xl font-bold leading-[1.1] sm:text-5xl">{grade} клас</h1>
          <p className="mt-3 text-base opacity-80">{gradeCaption(grade, labCount(labs))}</p>
        </div>
      </header>

      <main className="relative mx-auto -mt-12 max-w-3xl space-y-4 px-3 pb-20 sm:px-4">
        <div className="rounded-3xl border border-border bg-card p-3 shadow-card sm:p-5">
          <LabsList labs={labs} grade={grade} download={download} />
        </div>

        <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
          <p className="flex gap-2.5 rounded-2xl border border-border bg-card p-4">
            <Copy className="mt-0.5 size-4 shrink-0 text-accent" />
            <span>
              Кнопка копіювання дає покликання для учнів — надішліть його в
              клас чи додайте в Classroom.
            </span>
          </p>
          {hasGraphs && (
            <p className="flex gap-2.5 rounded-2xl border border-border bg-card p-4">
              <LineChart className="mt-0.5 size-4 shrink-0 text-accent" />
              <span>
                Для робіт з графіком оберіть режим: <b>Авто</b> — будується
                сам, <b>Вручну</b> — учень будує на сайті, <b>Фото</b> — на
                аркуші. Режим потрапляє в покликання.
              </span>
            </p>
          )}
          {download && (
            <p className="flex gap-2.5 rounded-2xl border border-border bg-card p-4">
              <Download className="mt-0.5 size-4 shrink-0 text-accent" />
              <span>
                Кнопка скачування зберігає роботу архівом: після розпакування
                вона відкривається файлом index.html без сайту.
              </span>
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

function GradeNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold text-foreground">Сторінку не знайдено</h1>
      <p className="text-muted-foreground">
        Такого посилання не існує.
      </p>
    </div>
  );
}
