import { createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { NUSH_CODE } from "@/labs/access-codes";
import { NUSH, NUSH_GRADES, NUSH_PROGRAM } from "@/labs/nush";
import { NushHeaderBar, ProgramNote } from "@/components/site/nush-parts";

/* /nush/<код> — огляд: 10, 11, 12 клас НУШ */
export const Route = createFileRoute("/nush/$code/")({
  loader: ({ params }) => {
    if (params.code !== NUSH_CODE) throw notFound();
  },
  head: () => ({
    meta: [{ title: "НУШ 10–12 — лабораторні роботи з фізики (поглиблений рівень)" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: NushHome,
  notFoundComponent: () => (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold text-foreground">Сторінку не знайдено</h1>
      <p className="text-muted-foreground">Такого посилання не існує.</p>
    </div>
  ),
});

function NushHome() {
  const { code } = Route.useParams();
  return (
    <div className="min-h-screen bg-background">
      <header className="relative overflow-hidden bg-gradient-hero pb-20">
        <div className="bg-grid-paper pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
        <NushHeaderBar />
        <div className="relative mx-auto max-w-3xl px-4 pt-12">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.25em] opacity-70">Фізика · НУШ · {NUSH_PROGRAM.since}</p>
          <h1 className="mt-2 text-4xl font-bold leading-[1.1] sm:text-5xl">10–12 класи</h1>
          <p className="mt-3 text-base opacity-80">Поглиблений рівень · {NUSH_PROGRAM.short}</p>
        </div>
      </header>
      <main className="relative mx-auto -mt-12 max-w-3xl space-y-4 px-3 pb-20 sm:px-4">
        <div className="grid gap-3 sm:grid-cols-3">
          {NUSH_GRADES.map((g) => (
            <a
              key={g}
              href={`${import.meta.env.BASE_URL}nush/${code}/${g}`}
              className="group rounded-3xl border border-border bg-card p-5 shadow-card transition hover:-translate-y-0.5"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">НУШ</p>
              <p className="mt-1 font-display text-3xl font-bold text-foreground">{g} клас</p>
              <p className="mt-1 text-sm text-muted-foreground">{NUSH[g].length} робіт</p>
              <ArrowRight className="mt-3 size-5 text-accent transition group-hover:translate-x-1" />
            </a>
          ))}
        </div>
        <ProgramNote />
      </main>
    </div>
  );
}
