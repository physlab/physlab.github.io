import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, Copy, FileDown, LineChart, ShoppingCart, Users } from "lucide-react";
import { LabsList } from "@/components/labs-list";
import { LinkSettingsButton } from "@/components/site/link-settings-button";
import { ThemeMenu } from "@/components/site/theme-menu";
import { demoGrades, demoLabs } from "@/labs/demo";
import { INSTRUCTION_PATH, SHOP_URL, sitePath } from "@/lib/site";

/** Демо: по дві роботи з кожного класу для ознайомлення перед придбанням */
export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Демо — спробуйте лабораторні роботи PhysLabs" },
      {
        name: "description",
        content: "Безкоштовні демо-роботи з фізики для 7–11 класів: відкрийте, заповніть, сформуйте PDF чи бланк для друку.",
      },
    ],
  }),
  component: Demo,
});

function Demo() {
  const grades = demoGrades();
  return (
    <div className="min-h-screen bg-background">
      <header className="relative overflow-hidden bg-gradient-hero pb-20">
        <div className="bg-grid-paper pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
        <div className="relative mx-auto flex max-w-4xl items-center justify-between px-4 pt-4">
          <a href={import.meta.env.BASE_URL} className="inline-flex items-center gap-2 font-display text-sm font-semibold opacity-90">
            <ArrowLeft className="size-4" /> PhysLabs
          </a>
          <div className="flex items-center gap-2">
            <LinkSettingsButton sampleSlug={demoLabs(7)[0]?.slug} />
            <ThemeMenu />
          </div>
        </div>
        <div className="relative mx-auto max-w-4xl px-4 pt-10">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.25em] opacity-70">Демо-доступ</p>
          <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-5xl">Спробуйте перед придбанням</h1>
          <p className="mt-4 max-w-2xl opacity-85">
            По дві роботи з кожного класу — з усіма варіантами виконання та
            інструментами вчителя. Відкрийте роботу як учень, заповніть,
            сформуйте PDF або бланк для друку.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={SHOP_URL}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-display font-semibold text-[oklch(0.28_0.075_250)] shadow-lift"
            >
              <ShoppingCart className="size-5" /> Повний доступ — у крамниці
            </a>
            <a href={sitePath(INSTRUCTION_PATH)} className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-2.5 font-display font-semibold hover:bg-white/10">
              <BookOpen className="size-5" /> Інструкція для учня
            </a>
          </div>
        </div>
      </header>

      <main className="relative mx-auto -mt-12 max-w-4xl space-y-5 px-3 pb-20 sm:px-4">
        <div className="grid gap-3 rounded-3xl border border-border bg-card p-4 text-sm text-muted-foreground shadow-card sm:grid-cols-2 sm:p-5">
          <p className="flex gap-2.5"><Copy className="mt-0.5 size-4 shrink-0 text-accent" /> Копіювання — покликання для учнів</p>
          <p className="flex gap-2.5"><LineChart className="mt-0.5 size-4 shrink-0 text-accent" /> Авто / Вручну / Фото — режим графіка</p>
          <p className="flex gap-2.5"><Users className="mt-0.5 size-4 shrink-0 text-accent" /> ООП 3–5 — адаптований варіант</p>
          <p className="flex gap-2.5"><FileDown className="mt-0.5 size-4 shrink-0 text-accent" /> DOCX — бланк для друку на 2–4 сторінки</p>
        </div>

        {grades.map((grade) => (
          <section key={grade} className="rounded-3xl border border-border bg-card p-3 shadow-card sm:p-5">
            <h2 className="mb-3 flex items-center gap-3 px-1 text-lg font-semibold text-foreground">
              <span className={`flex size-9 items-center justify-center rounded-xl font-display font-bold text-white bg-grade-${grade}`}>{grade}</span>
              {grade} клас
              <span className="ml-auto rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-muted-foreground">демо</span>
            </h2>
            <LabsList labs={demoLabs(grade)} grade={grade} />
          </section>
        ))}

        <div className="rounded-3xl border-2 border-dashed border-accent/40 p-6 text-center">
          <p className="font-semibold text-foreground">Сподобалося? Решта робіт — у повному доступі для вашого класу.</p>
          <a
            href={SHOP_URL}
            target="_blank"
            rel="noopener"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-accent px-6 py-3 font-display font-semibold text-accent-foreground shadow-lift"
          >
            <ShoppingCart className="size-5" /> Перейти до крамниці
          </a>
        </div>
      </main>
    </div>
  );
}
