import { useEffect, useState } from "react";
import { visitedGrades } from "@/lib/visited-grades";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  ChevronDown,
  Download,
  Eye,
  FileText,
  FlaskConical,
  LineChart,
  MonitorPlay,
  PlayCircle,
  Scale,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
} from "lucide-react";
import { gradesInUse, labsByGrade } from "@/labs/registry";
import { groupLabs } from "@/labs/groups";
import { gradeCaption } from "@/labs/grade-labels";
import { labCount } from "@/labs/groups";
import type { Grade } from "@/labs/types";
import { ThemeMenu } from "@/components/site/theme-menu";
import { INSTRUCTION_PATH, SHOP_URL, sitePath } from "@/lib/site";

/**
 * Головна сторінка домену: що таке PhysLabs, скріншоти, каталог робіт
 * (будується з реєстру автоматично), покликання на крамницю та інструкцію.
 * Самі роботи звідси не відкриваються — доступ дає покликання вчителю.
 */

const SCREENSHOTS = [
  { file: "lab-desktop.webp", caption: "Бланк роботи: мета, обладнання, таблиці, формули" },
  { file: "graph-manual.webp", caption: "Учень будує графік на «міліметрівці» прямо на сайті" },
  { file: "grade-list.webp", caption: "Список робіт класу: варіанти, режим графіка, покликання" },
  { file: "criteria.webp", caption: "Критерії оцінювання та підказки з позначкою в PDF" },
  { file: "lab-mobile.webp", caption: "Зручно і з телефона" },
  { file: "themes.webp", caption: "Теми оформлення, зокрема контрастна" },
];

const FEATURES = [
  { icon: FlaskConical, title: "Кілька способів виконання", text: "Кожна робота — з реальними приладами, за відеодослідом або в онлайн-симуляції (PhET, Tinkercad, власні моделі)." },
  { icon: FileText, title: "Звіт у PDF", text: "Учень заповнює бланк у браузері й одним натисканням отримує охайний PDF з датою та технічними даними — для Classroom, пошти чи месенджера." },
  { icon: LineChart, title: "Графіки трьома способами", text: "Автопобудова, побудова вручну вбудованими інструментами або фото графіка з аркуша — вибирає вчитель." },
  { icon: Scale, title: "Критерії за наказом № 722", text: "У кожній роботі — критерії оцінювання за 12-бальною шкалою відповідно до наказу МОН № 722 від 04.05.2026." },
  { icon: Eye, title: "Підказки з позначкою", text: "Приховані пояснення до завдань. Якщо учень їх відкриває, у PDF з'являється позначка — учитель це бачить." },
  { icon: ShieldCheck, title: "Академічна доброчесність", text: "Блок «Джерела» в кожній роботі: підручник, відео, симуляції з авторами та покликаннями." },
  { icon: Smartphone, title: "Телефон, планшет, комп'ютер", text: "Адаптовано для мобільних браузерів; PDF з телефона виглядає так само, як з комп'ютера." },
  { icon: Download, title: "Роботу можна скачати", text: "Учитель може зберегти роботу архівом — вона відкривається з диска без сайту." },
];

const STEPS = [
  { title: "Придбайте доступ", text: "У крамниці оберіть потрібний клас. Ви отримаєте покликання на сторінку робіт класу." },
  { title: "Оберіть роботу й варіант", text: "З приладами, за відео чи симуляція; для графіків — режим побудови." },
  { title: "Надішліть покликання учням", text: "Кнопка копіювання поруч із кожною роботою. Підійде Classroom, Viber, Telegram." },
  { title: "Отримайте PDF-звіти", text: "Учні виконують роботу та надсилають PDF. Підказки й джерела видно у звіті." },
];

export function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="relative overflow-hidden bg-gradient-hero">
        <div className="bg-grid-paper pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black_30%,transparent)]" aria-hidden />
        <div className="relative mx-auto flex max-w-6xl items-center justify-between px-4 pt-5">
          <span className="inline-flex items-center gap-2 font-display text-base font-bold">
            <span className="flex size-8 items-center justify-center rounded-xl bg-white/15 text-sm">Ф</span>
            PhysLabs
          </span>
          <nav className="flex items-center gap-2 text-sm">
            <a href={sitePath("demo")} className="hidden rounded-full px-3 py-2 opacity-85 transition hover:bg-white/10 sm:inline">Демо</a>
            <a href="#catalog" className="hidden rounded-full px-3 py-2 opacity-85 transition hover:bg-white/10 sm:inline">Каталог</a>
            <a href={sitePath(INSTRUCTION_PATH)} className="hidden rounded-full px-3 py-2 opacity-85 transition hover:bg-white/10 sm:inline">Інструкція</a>
            <ThemeMenu />
          </nav>
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-20 pt-14 lg:grid-cols-[1.1fr_1fr] lg:pb-28 lg:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur">
              Фізика · 7–11 класи · НУШ
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">
              Лабораторні роботи з фізики онлайн
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed opacity-85 sm:text-lg">
              Інтерактивні бланки лабораторних робіт за чинними програмами: з
              приладами, за відео або в симуляції. Учень заповнює роботу в
              браузері й надсилає вчителю PDF.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={SHOP_URL}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-display text-base font-semibold text-[oklch(0.28_0.075_250)] shadow-lift transition hover:-translate-y-0.5"
              >
                <ShoppingCart className="size-5" />
                Придбати доступ
              </a>
              <a
                href={sitePath("demo")}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 font-display text-base font-semibold transition hover:bg-white/20"
              >
                <PlayCircle className="size-5" />
                Спробувати демо
              </a>
              <a
                href={sitePath(INSTRUCTION_PATH)}
                className="inline-flex items-center gap-2 rounded-full px-4 py-3 font-display text-base font-semibold opacity-90 transition hover:bg-white/10"
              >
                <BookOpen className="size-5" />
                Інструкція
              </a>
            </div>
            <BackToGrades />
            <Stats />
          </div>
          <div className="relative hidden lg:block">
            <img
              src={`${import.meta.env.BASE_URL}screenshots/lab-desktop.webp`}
              alt="Приклад лабораторної роботи PhysLabs"
              className="rounded-2xl border border-white/20 shadow-2xl"
              loading="eager"
            />
            <img
              src={`${import.meta.env.BASE_URL}screenshots/lab-mobile.webp`}
              alt="Робота на телефоні"
              className="absolute -bottom-10 -left-10 w-36 rounded-2xl border-4 border-white/80 shadow-2xl"
            />
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <SectionTitle kicker="Можливості" title="Усе для лабораторних — в одному місці" />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-3xl border border-border bg-card p-5 shadow-card">
                <span className="flex size-10 items-center justify-center rounded-xl bg-surface text-accent">
                  <f.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-foreground">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-surface py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4">
            <SectionTitle kicker="Скріншоти" title="Як це виглядає" />
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {SCREENSHOTS.map((s) => (
                <figure key={s.file} className="overflow-hidden rounded-3xl border border-border bg-card shadow-card">
                  <div className="aspect-[4/3] overflow-hidden bg-muted">
                    <img
                      src={`${import.meta.env.BASE_URL}screenshots/${s.file}`}
                      alt={s.caption}
                      loading="lazy"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <figcaption className="px-4 py-3 text-sm text-muted-foreground">{s.caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <SectionTitle kicker="Як почати" title="Чотири кроки для вчителя" />
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative rounded-3xl border border-border bg-card p-5 shadow-card">
                <span className="flex size-9 items-center justify-center rounded-full bg-gradient-accent font-display font-bold text-accent-foreground">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-semibold text-foreground">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="catalog" className="bg-surface py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4">
            <SectionTitle kicker="Каталог" title="Роботи за класами" />
            <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-muted-foreground">
              <PlayCircle className="mr-1 inline size-4" /> за відео ·{" "}
              <MonitorPlay className="mr-1 inline size-4" /> симуляція ·{" "}
              <FlaskConical className="mr-1 inline size-4" /> з приладами ·{" "}
              <Camera className="mr-1 inline size-4" /> фото графіка
            </p>
            <div className="mt-8 space-y-3">
              {gradesInUse.map((g) => (
                <GradeCatalog key={g} grade={g} />
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:py-24">
          <h2 className="text-3xl font-bold text-foreground sm:text-4xl">Готові спробувати?</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Доступ до робіт потрібного класу можна придбати в крамниці. Учням
            достатньо покликання — реєстрація не потрібна.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href={SHOP_URL}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-accent px-7 py-3 font-display font-semibold text-accent-foreground shadow-lift transition hover:-translate-y-0.5"
            >
              <ShoppingCart className="size-5" /> Перейти до крамниці <ArrowRight className="size-4" />
            </a>
            <a
              href={sitePath("demo")}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-7 py-3 font-display font-semibold text-foreground transition hover:bg-muted"
            >
              <PlayCircle className="size-5" /> Спробувати демо-роботи
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} PhysLabs — лабораторні роботи з фізики ·{" "}
        <a href={SHOP_URL} target="_blank" rel="noopener" className="underline underline-offset-4">крамниця</a> ·{" "}
        <a href={sitePath(INSTRUCTION_PATH)} className="underline underline-offset-4">інструкція</a>
      </footer>
    </div>
  );
}

/** Кнопки повернення до сторінок класів, які вже відкривали в цьому браузері */
function BackToGrades() {
  const [list, setList] = useState<{ code: string; grade: Grade }[]>([]);
  useEffect(() => setList(visitedGrades()), []);
  if (!list.length) return null;
  return (
    <div className="mt-6 flex flex-wrap items-center gap-2">
      {list.map((v) => (
        <a
          key={v.code}
          href={`${import.meta.env.BASE_URL}grades/${v.code}`}
          className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:bg-white/25"
        >
          <ArrowLeft className="size-4" />
          До робіт {v.grade} класу
        </a>
      ))}
    </div>
  );
}

function Stats() {
  const total = gradesInUse.reduce((n, g) => n + labCount(labsByGrade(g)), 0);
  const variants = gradesInUse.reduce((n, g) => n + labsByGrade(g).length, 0);
  const items = [
    { value: total, label: "робіт" },
    { value: variants, label: "варіантів виконання" },
    { value: gradesInUse.length, label: "класів" },
  ];
  return (
    <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
      {items.map((i) => (
        <div key={i.label}>
          <dt className="sr-only">{i.label}</dt>
          <dd className="font-display text-3xl font-bold">{i.value}</dd>
          <dd className="text-sm opacity-75">{i.label}</dd>
        </div>
      ))}
    </dl>
  );
}

function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="text-center">
      <p className="font-display text-xs font-semibold uppercase tracking-[0.25em] text-accent">{kicker}</p>
      <h2 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
    </div>
  );
}

function GradeCatalog({ grade }: { grade: Grade }) {
  const [open, setOpen] = useState(false);
  const groups = groupLabs(labsByGrade(grade));
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-4 px-5 py-4 text-left"
      >
        <span className={`flex size-11 items-center justify-center rounded-xl font-display text-lg font-bold text-white bg-grade-${grade}`}>
          {grade}
        </span>
        <span className="flex-1">
          <span className="block font-semibold text-foreground">{grade} клас</span>
          <span className="block text-sm text-muted-foreground">{gradeCaption(grade, groups.length)}</span>
        </span>
        <ChevronDown className={`size-5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ol className="space-y-2 border-t border-border px-5 py-4">
          {groups.map((g) => (
            <li key={g.key} className="flex gap-3 text-sm">
              <span className="w-6 shrink-0 text-right font-semibold text-muted-foreground">{g.badge}.</span>
              <span className="flex-1 text-foreground">
                {g.title}
                {g.variants.length > 1 && (
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {g.variants.map((v) => v.kind).join(" · ")}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
