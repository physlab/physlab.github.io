import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  LineChart,
  Palette,
  PenLine,
  Scale,
  Send,
  ShieldCheck,
  Smartphone, EyeOff } from "lucide-react";
import { ThemeMenu } from "@/components/site/theme-menu";
import { SHOP_URL } from "@/lib/site";

/** Інструкція для учня: як заповнити роботу, сформувати PDF і надіслати */
export const Route = createFileRoute("/instrukciya")({
  head: () => ({
    meta: [
      { title: "Як виконати й надіслати лабораторну роботу — PhysLabs" },
      {
        name: "description",
        content:
          "Покрокова інструкція для учня: як заповнити онлайн-лабораторну з фізики, побудувати графік, сформувати PDF і надіслати роботу вчителю.",
      },
    ],
  }),
  component: Instruction,
});

const TOC = [
  ["vidkryty", "Як відкрити роботу"],
  ["zapovnyty", "Як заповнювати"],
  ["grafik", "Графік"],
  ["pidkazky", "Підказки та критерії"],
  ["pdf", "Як сформувати PDF"],
  ["vidpravka", "Як надіслати на перевірку"],
  ["dobrochesnist", "Академічна доброчесність"],
  ["dostupnist", "Теми й розмір шрифту"],
] as const;

function Instruction() {
  return (
    <div className="min-h-screen bg-background">
      <header className="relative overflow-hidden bg-gradient-hero pb-16">
        <div className="bg-grid-paper pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
        <div className="relative mx-auto flex max-w-3xl items-center justify-between px-4 pt-4">
          <a href={import.meta.env.BASE_URL} className="inline-flex items-center gap-2 font-display text-sm font-semibold opacity-90">
            <span className="flex size-7 items-center justify-center rounded-lg bg-white/15 text-xs font-bold">Ф</span>
            PhysLabs
          </a>
          <ThemeMenu />
        </div>
        <div className="relative mx-auto max-w-3xl px-4 pt-10">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.25em] opacity-70">Інструкція для учня</p>
          <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-5xl">Як виконати й надіслати лабораторну роботу</h1>
          <p className="mt-4 max-w-2xl opacity-85">
            Займе 3 хвилини читання. Збережіть сторінку — вона знадобиться для кожної роботи.
          </p>
        </div>
      </header>

      <main className="relative mx-auto -mt-8 max-w-3xl space-y-5 px-3 pb-20 sm:px-4">
        <nav aria-label="Зміст" className="rounded-3xl border border-border bg-card p-4 shadow-card sm:p-6">
          <p className="text-sm font-semibold text-foreground">Зміст</p>
          <ol className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
            {TOC.map(([id, title], i) => (
              <li key={id}>
                <a href={`#${id}`} className="text-accent underline-offset-4 hover:underline">
                  {i + 1}. {title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <Block id="vidkryty" icon={<Smartphone />} title="1. Як відкрити роботу">
          <p>
            Учитель надсилає покликання на конкретну роботу. Відкрийте його в
            браузері (Chrome, Edge, Safari, Firefox) на комп'ютері, планшеті чи
            телефоні. Реєструватися не потрібно.
          </p>
          <p>
            Вгорі сторінки — номер роботи, варіант виконання (з приладами, за
            відео або симуляція), мета й обладнання. Під ними — блок
            «Критерії оцінювання».
          </p>
        </Block>

        <Block id="zapovnyty" icon={<PenLine />} title="2. Як заповнювати">
          <Steps
            items={[
              <>
                <b>Спершу впишіть клас і прізвище з ім'ям</b> — без них PDF не
                сформується (порожні поля підсвітяться червоним).
              </>,
              "Виконуйте пункти по порядку. Результати вимірювань одразу вписуйте в таблицю.",
              <>
                Дробові числа можна писати з комою або крапкою: <code>0,75</code> чи <code>0.75</code>.
              </>,
              "На телефоні широку таблицю можна гортати вбік (з'явиться підказка «Гортайте таблицю вбік →»).",
              "У відповідях пишіть розв'язання повністю: формула → підстановка → результат з одиницями.",
              "У блок «Фото» додайте знімки установки або скриншоти симуляції (кнопка «Додати фото» чи перетягування файлу).",
            ]}
          />
          <Warn>
            Дані зберігаються лише у відкритій вкладці. Не закривайте й не
            оновлюйте сторінку, доки не сформуєте PDF.
          </Warn>
        </Block>

        <Block id="grafik" icon={<LineChart />} title="3. Графік">
          <p>Залежно від того, що обрав учитель, графік у роботі буває трьох видів:</p>
          <ul className="space-y-2">
            <li className="flex gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" />
              <span><b>Автопобудова</b> — графік малюється сам за даними таблиці; порівняйте його зі своїми розрахунками.</span>
            </li>
            <li className="flex gap-2">
              <PenLine className="mt-0.5 size-4 shrink-0 text-accent" />
              <span>
                <b>Вручну на сайті</b> — задайте межі осей, інструментом «Точка»
                нанесіть точки з таблиці, потім «Пряма» (проведіть пальцем чи
                мишею — пряма сама продовжиться до осей) або «Крива». Під полем
                видно координати курсора. «Гумка» стирає, «Скасувати» повертає
                останню дію.
              </span>
            </li>
            <li className="flex gap-2">
              <Camera className="mt-0.5 size-4 shrink-0 text-accent" />
              <span>
                <b>Фото з аркуша</b> — побудуйте графік у зошиті в клітинку або на
                міліметровому папері, підпишіть осі й одиниці, сфотографуйте
                рівно й при доброму освітленні та додайте фото.
              </span>
            </li>
          </ul>
        </Block>

        <Block id="pidkazky" icon={<Eye />} title="4. Підказки, виходи зі сторінки, критерії оцінювання">
          <p>
            <Scale className="mr-1 inline size-4 text-accent" />
            <b>Критерії оцінювання</b> (на початку роботи) показують, за що
            можна отримати кожен бал за 12-бальною шкалою. Їх можна відкривати
            скільки завгодно — це не впливає на оцінку.
          </p>
          <p>
            <Eye className="mr-1 inline size-4 text-amber-600" />
            <b>Підказки</b> приховані під жовтими блоками. Перед відкриттям
            з'явиться попередження: перегляд підказки <b>фіксується в PDF</b> і
            може вплинути на оцінку за самостійність. Позначка зберігається
            місяць навіть після перезавантаження сторінки — спершу спробуйте
            впоратися самостійно.
          </p>
          <p>
            <EyeOff className="mr-1 inline size-4 text-amber-600" />
            <b>Виходи зі сторінки роботи</b> — перехід на іншу вкладку, в іншу
            програму, згортання браузера — <b>фіксуються, якщо це ввімкнув
            учитель</b>: після повернення на 2 секунди з'явиться повідомлення,
            а в PDF буде вказано, скільки разів і як довго вас не було на
            сторінці. <b>Вчитель може знизити за це оцінку.</b> Не вважаються виходом: робота у вбудованій симуляції чи
            відео, вибір фото, збереження PDF і покликання з самої роботи
            (їх позначено окремо).
          </p>
        </Block>

        <Block id="pdf" icon={<FileText />} title="5. Як сформувати PDF">
          <Steps
            items={[
              "Перевірте, що заповнено всі поля, додано фото й побудовано графік.",
              <>Унизу сторінки натисніть <b>«Скачати PDF»</b> і зачекайте кілька секунд.</>,
              <>
                Файл з назвою «<i>клас прізвище</i>.pdf» збережеться в «Завантаження»
                (на телефоні — у «Файли» → «Завантаження»).
              </>,
              "Відкрийте PDF і перевірте, що все читається. Остання сторінка — технічна (дата, час, пристрій), її не видаляйте.",
            ]}
          />
          <Warn>
            Якщо браузер не зміг створити файл, відкриється вікно друку —
            оберіть «Зберегти як PDF» замість принтера.
          </Warn>
        </Block>

        <Block id="vidpravka" icon={<Send />} title="6. Як надіслати роботу на перевірку">
          <p>Надішліть PDF туди, куди сказав учитель:</p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <b>Google Classroom</b>: відкрийте завдання → «Ваша робота» →
              «Додати або створити» → «Файл» → оберіть PDF → <b>«Здати»</b>.
            </li>
            <li>
              <b>Viber / Telegram</b>: у чаті з учителем натисніть скріпку →
              «Файл» (не «Фото»!) → оберіть PDF.
            </li>
            <li>
              <b>Електронна пошта</b>: у темі листа вкажіть клас, прізвище та
              номер роботи, додайте PDF як вкладення.
            </li>
            <li>
              <b>Інша платформа</b> (НУШ-журнал, «Мій клас», Moodle тощо) —
              завантажте PDF у відповідь на завдання.
            </li>
          </ul>
          <p className="text-sm text-muted-foreground">
            Не надсилайте скриншоти чи фото екрана замість PDF — у них
            немає технічної сторінки, і робота може бути не зарахована.
          </p>
        </Block>

        <Block id="dobrochesnist" icon={<ShieldCheck />} title="7. Академічна доброчесність">
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Виконуйте вимірювання самостійно; не переписуйте чужі результати й висновки.</li>
            <li>Відео й симуляції в роботах — чужі матеріали; їхні автори вказані в блоці «Джерела» внизу роботи.</li>
            <li>Якщо використовуєте додаткові джерела (сайти, довідники), згадайте їх у висновку.</li>
          </ul>
        </Block>

        <Block id="dostupnist" icon={<Palette />} title="8. Теми й розмір шрифту">
          <p>
            Кнопка <b>«Тема»</b> вгорі сторінки змінює оформлення: понад
            двадцять тем — від спокійних («Озеро», «Папір», «Ніч») до
            яскравих («Вишиванка», «Космос», «Комікс»). Там само можна
            збільшити шрифт (А+, А++).
          </p>
          <p>
            Кнопка з оком (<b>«Для слабозорих»</b>) одним натисканням вмикає
            контрастну тему з великим шрифтом; повторне натискання повертає
            звичайний вигляд. PDF завжди формується у світлому оформленні.
          </p>
          <p>
            <Download className="mr-1 inline size-4 text-accent" />
            Якщо вчитель дав роботу архівом: розпакуйте його й відкрийте файл
            <code> index.html</code>. Для відео й симуляцій потрібен інтернет.
          </p>
        </Block>

        <p className="pt-4 text-center text-sm text-muted-foreground">
          Учителям: доступ до робіт —{" "}
          <a href={SHOP_URL} target="_blank" rel="noopener" className="text-accent underline underline-offset-4">
            у крамниці
          </a>
          .
        </p>
      </main>
    </div>
  );
}

function Block({ id, icon, title, children }: { id: string; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-4 space-y-3 rounded-3xl border border-border bg-card p-4 text-[0.95rem] leading-relaxed text-foreground shadow-card sm:p-7">
      <h2 className="flex items-center gap-3 text-lg font-semibold sm:text-xl">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface text-accent [&>svg]:size-5">
          {icon}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="space-y-2">
      {items.map((it, i) => (
        <li key={i} className="flex gap-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gradient-accent text-xs font-bold text-accent-foreground">
            {i + 1}
          </span>
          <span>{it}</span>
        </li>
      ))}
    </ol>
  );
}

function Warn({ children }: { children: ReactNode }) {
  return (
    <p className="flex gap-2.5 rounded-xl border border-amber-500/40 bg-amber-50 p-3 text-sm text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
