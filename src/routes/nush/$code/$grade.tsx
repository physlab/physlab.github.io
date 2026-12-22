import { createFileRoute, notFound } from "@tanstack/react-router";
import { Copy, LineChart } from "lucide-react";
import { NushHeaderBar, ProgramNote } from "@/components/site/nush-parts";
import { NUSH_CODE } from "@/labs/access-codes";
import { NUSH_PROGRAM, NUSH_GRADES, nushLabs, nushTheme, type NushGrade } from "@/labs/nush";
import { labCount } from "@/labs/groups";
import { LabsList } from "@/components/labs-list";

/* /nush/<код>/10 | 11 | 12 — список робіт класу НУШ за модельною програмою */
export const Route = createFileRoute("/nush/$code/$grade")({
  loader: ({ params }) => {
    const g = Number(params.grade) as NushGrade;
    if (params.code !== NUSH_CODE || !NUSH_GRADES.includes(g)) throw notFound();
    return { grade: g, labs: nushLabs(g) };
  },
  head: ({ loaderData }) => ({
    meta: [
      ...(loaderData ? [{ title: `${loaderData.grade} клас (НУШ) — лабораторні роботи з фізики` }] : []),
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: NushGradePage,
  notFoundComponent: () => (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold text-foreground">Сторінку не знайдено</h1>
      <p className="text-muted-foreground">Такого посилання не існує.</p>
    </div>
  ),
});

function NushGradePage() {
  const { grade, labs } = Route.useLoaderData();
  const { code } = Route.useParams();
  const ready = labs.filter((l) => l.Content);
  return (
    <div className="min-h-screen bg-background">
      <header className="relative overflow-hidden bg-gradient-hero pb-20">
        <div className="bg-grid-paper pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
        <NushHeaderBar sample={ready[0]?.slug} graph={ready.find((l) => l.graph)?.slug} />
        <div className="relative mx-auto max-w-3xl px-4 pt-12">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.25em] opacity-70">
            Фізика · НУШ · поглиблений рівень
          </p>
          <h1 className="mt-2 text-4xl font-bold leading-[1.1] sm:text-5xl">{grade} клас (НУШ)</h1>
          <p className="mt-3 text-base opacity-80">{labCount(labs)} лабораторних робіт · {NUSH_PROGRAM.short}</p>
          <nav className="mt-4 flex flex-wrap gap-2 text-sm">
            {NUSH_GRADES.map((g) => (
              <a
                key={g}
                href={`${import.meta.env.BASE_URL}nush/${code}/${g}`}
                aria-current={g === grade ? "page" : undefined}
                className={`rounded-full border border-current/25 px-3 py-1 font-semibold transition ${g === grade ? "bg-white/25" : "bg-white/10 hover:bg-white/20"}`}
              >
                {g} клас
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main className="relative mx-auto -mt-12 max-w-3xl space-y-4 px-3 pb-20 sm:px-4">
        <div className="rounded-3xl border border-border bg-card p-3 shadow-card sm:p-5">
          <LabsList labs={labs} grade={nushTheme(grade)} />
        </div>
        <ProgramNote />
        <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
          <p className="flex gap-2.5 rounded-2xl border border-border bg-card p-4">
            <Copy className="mt-0.5 size-4 shrink-0 text-accent" />
            <span>Кнопка копіювання дає покликання для учнів — у ньому вже є номер роботи за програмою НУШ.</span>
          </p>
          <p className="flex gap-2.5 rounded-2xl border border-border bg-card p-4">
            <LineChart className="mt-0.5 size-4 shrink-0 text-accent" />
            <span>Режим графіків (Авто / Вручну / Фото) — у «Налаштуваннях видачі» або в рядку роботи.</span>
          </p>
        </div>
      </main>
    </div>
  );
}
