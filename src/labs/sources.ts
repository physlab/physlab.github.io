import type { Grade, LabSource } from "./types";

/**
 * Джерела, що автоматично додаються до кожної роботи класу (зазвичай —
 * підручник, за яким складено бланк). Допишіть свій підручник для класу.
 */
export const GRADE_SOURCES: Partial<Record<Grade, LabSource[]>> = {
  7: [
    {
      title:
        "Фізика : підруч. для 7 кл. закл. загал. серед. освіти / В. Г. Бар'яхтар, Ф. Я. Божинова, С. О. Довгий, М. М. Кірюхін, О. О. Кірюхіна ; за ред. С. О. Довгого. — Харків : Ранок, 2024. — 272 с.",
      url: "https://rnk.com.ua/106125",
    },
  ],
  10: [
    {
      title:
        "Фізика (рівень стандарту) : підруч. для 10 кл. закл. загал. серед. освіти / В. Г. Бар'яхтар, С. О. Довгий, Ф. Я. Божинова, О. О. Кірюхіна ; за ред. В. Г. Бар'яхтара, С. О. Довгого. — Харків : Ранок, 2018.",
    },
  ],
};

/** Відомі сервіси вбудованих матеріалів: як їх підписати в «Джерелах» */
type Provider = {
  test: RegExp;
  describe: (url: URL) => LabSource;
};

const PROVIDERS: Provider[] = [
  {
    test: /(^|\.)youtube(-nocookie)?\.com$|(^|\.)youtu\.be$/,
    describe: (u) => {
      const id =
        u.hostname.endsWith("youtu.be")
          ? u.pathname.slice(1)
          : u.pathname.startsWith("/embed/")
            ? u.pathname.split("/")[2]
            : (u.searchParams.get("v") ?? "");
      return {
        title: "Відео YouTube",
        url: id ? `https://www.youtube.com/watch?v=${id}` : u.toString(),
        author: "автор відео — див. сторінку відео на YouTube",
      };
    },
  },
  {
    test: /(^|\.)phet\.colorado\.edu$/,
    describe: (u) => {
      const file = u.pathname.split("/").pop() ?? "";
      const name = file
        .replace(/_(uk|en|ru)\.html$/, "")
        .replace(/\.html$/, "")
        .replace(/-/g, " ");
      return {
        title: `PhET Interactive Simulations: «${name}»`,
        url: u.toString(),
        author: "University of Colorado Boulder, https://phet.colorado.edu",
        license: "CC BY 4.0",
      };
    },
  },
  {
    test: /(^|\.)tinkercad\.com$/,
    describe: (u) => ({
      title: "Модель електричного кола в Autodesk Tinkercad",
      url: u.toString(),
      author: "Autodesk Tinkercad",
    }),
  },
  {
    test: /(^|\.)thephysicsaviary\.com$/,
    describe: (u) => ({
      title: "Інтерактивна лабораторія The Physics Aviary",
      url: u.toString(),
      author: "Frank Lee, The Physics Aviary",
    }),
  },
  {
    test: /(^|\.)phydemo\.app$/,
    describe: (u) => ({
      title: "Ray Optics Simulation (PhyDemo)",
      url: u.toString(),
      author: "Yi-Ting Tu та співавтори, https://phydemo.app",
      license: "Apache-2.0",
    }),
  },
  {
    test: /(^|\.)pearsoncmg\.com$/,
    describe: (u) => ({
      title: "Симуляція «Calorimetry» (Pearson Chemistry Simulations)",
      url: u.toString(),
      author: "Pearson Education",
    }),
  },
  {
    test: /(^|\.)fin-calc\.org\.ua$/,
    describe: (u) => ({
      title: "Онлайн-калькулятор тригонометричних функцій",
      url: u.toString(),
      author: "fin-calc.org.ua",
    }),
  },
  {
    test: /(^|\.)google\.com$/,
    describe: (u) => ({ title: "Документ Google", url: u.toString() }),
  },
];

/** Перетворює адресу вбудованого матеріалу (iframe, відео) на опис джерела */
export function describeEmbed(src: string): LabSource | null {
  let u: URL;
  try {
    u = new URL(src, window.location.href);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(u.protocol)) return null;
  if (u.origin === window.location.origin) return null; // власні моделі сайту
  const provider = PROVIDERS.find((p) => p.test.test(u.hostname));
  return provider
    ? provider.describe(u)
    : { title: `Інтерактивний ресурс (${u.hostname})`, url: u.toString() };
}
