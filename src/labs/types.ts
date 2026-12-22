import type { ComponentType, ReactNode } from "react";

export type Grade = 7 | 8 | 9 | 10 | 11;

/** Джерело, використане в роботі (для блоку «Джерела») */
export type LabSource = {
  /** Опис джерела: автори, назва, рік або назва відео/симуляції */
  title: string;
  /** Покликання (необов'язково для друкованих джерел) */
  url?: string;
  /** Автор/власник, напр. канал YouTube чи організація */
  author?: string;
  /** Ліцензія, якщо відома: "CC BY 4.0" */
  license?: string;
};

export type LabMeta = {
  /** <title> сторінки та og:title */
  title: string;
  /** meta description та og:description */
  description: string;
};

/**
 * Опис однієї лабораторної роботи.
 *
 * Мінімум (тільки картка у списку, робота ще не перенесена в онлайн-формат):
 *   { slug, grade, badge, title }
 *
 * Повний опис (робота доступна для виконання онлайн) додатково містить
 * number/goal/equipment/sheetName/Content (і, бажано, meta).
 */
export type LabDefinition = {
  /** Унікальний ідентифікатор у межах сайту, використовується в URL /labs/:slug */
  slug: string;
  grade: Grade;
  /** Порядковий номер у списку класу (або емодзі-маркер) */
  badge: string;
  /** Назва роботи — однакова для всіх її варіантів, без «Варіант N (…)» */
  title: string;
  /**
   * Спосіб виконання, якщо в роботи кілька варіантів: "За відео",
   * "Симуляція", "Симуляція PhET", "Симуляція Tinkercad", "З приладами"…
   * Номер варіанта ("Варіант 2") рахується автоматично з порядку badge.
   * Для основного варіанта поле можна не вказувати — буде "З приладами".
   */
  variant?: string;
  /**
   * У роботі будується графік (використано <GraphTask>). Тоді вчитель у
   * списку робіт може вибрати режим: автопобудова, вручну чи фото з листка.
   */
  graph?: boolean;
  /** Робота НУШ 10–12 (поглиблений рівень): "12.3" — клас і номер за модельною програмою.
   *  Для нових робіт задається у файлі (тоді в списках старих класів робота не показується);
   *  у списках НУШ додається до всіх робіт і потрапляє в покликання ?nush=12.3 */
  nush?: string;
  /**
   * Джерела, яких автоматика не знайде (підручник, стаття, фото з інтернету).
   * Відео YouTube, симуляції PhET/Tinkercad та інші вбудовані iframe
   * збираються в блок «Джерела» автоматично — їх дописувати не треба.
   */
  sources?: LabSource[];

  /** Номер роботи для заголовка сторінки, напр. "№ 5" */
  number?: string;
  goal?: ReactNode;
  equipment?: ReactNode;
  /** Назва аркуша/роботи, під якою звіт іде на бекенд і в PDF */
  sheetName?: string;
  meta?: LabMeta;
  /** Компонент з бланком роботи (все, що всередині <LabForm>). Якщо відсутній — робота ще не перенесена. */
  Content?: ComponentType;
};

/** Лабораторна робота, доступна для виконання онлайн (усі опційні поля заповнені) */
export type AvailableLabDefinition = LabDefinition &
  Required<
    Pick<
      LabDefinition,
      "number" | "goal" | "equipment" | "sheetName" | "Content"
    >
  >;

export function isAvailable(lab: LabDefinition): lab is AvailableLabDefinition {
  return Boolean(lab.Content);
}
