import { useCallback, useEffect, useState } from "react";

/**
 * Теми оформлення. Щоб додати нову — опишіть її змінні в styles.css (або
 * themes-extra.css) під селектором [data-theme="<id>"] і додайте рядок сюди.
 * Групи: main — основні PhysLabs, classic і bold — теми «Конструктора сайту».
 * swatch — CSS-фон кружечка в меню; fonts — Google Fonts теми (підвантажуються
 * лише тоді, коли тему обрано); dark — темна тема (для класу .dark).
 */
export type ThemeDef = {
  id: string;
  label: string;
  description: string;
  group: "main" | "classic" | "bold";
  swatch: string;
  dark?: boolean;
  fonts?: string;
};

export const THEME_GROUPS: Record<ThemeDef["group"], string> = {
  main: "Основні",
  classic: "Класичні",
  bold: "Яскраві стилі",
};

export const THEMES: ThemeDef[] = [
  { id: "light", label: "Світла", description: "Типова тема PhysLabs", group: "main", swatch: "linear-gradient(135deg, #1c3a5e 50%, #3fb1c7 50%)" },
  { id: "dark", label: "Темна", description: "Для вечірньої роботи", group: "main", swatch: "linear-gradient(135deg, #111827 50%, #7dd3e3 50%)", dark: true },
  { id: "warm", label: "Тепла", description: "М'які паперові кольори", group: "main", swatch: "linear-gradient(135deg, #f6efe0 50%, #2b3a75 50%)" },
  { id: "contrast", label: "Контрастна", description: "Для людей зі слабким зором", group: "main", swatch: "linear-gradient(135deg, #000000 50%, #ffe600 50%)", dark: true },
  { id: "paper", label: "Папір", description: "Чорно-біла, за логотипом ліцею", group: "classic", swatch: "#161616" },
  { id: "lake", label: "Озеро", description: "Спокійна синя", group: "classic", swatch: "#1f4e79" },
  { id: "reed", label: "Очерет", description: "Спокійна зелена", group: "classic", swatch: "#2f5d3a" },
  { id: "dawn", label: "Світанок", description: "Тепла теракотова", group: "classic", swatch: "#b4532a" },
  { id: "night", label: "Ніч", description: "Темна", group: "classic", swatch: "linear-gradient(135deg, #121212 50%, #ece8df 50%)", dark: true },
  { id: "anime", label: "Аніме", description: "Пастельні кольори, зірочки, круглі форми", group: "bold", swatch: "linear-gradient(135deg, #ff8fc7, #8ec5ff)",
    fonts: "https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@500;800&family=Nunito:wght@400;700&display=swap" },
  { id: "techno", label: "Техно", description: "Неон, сітка й моноширинний шрифт", group: "bold", swatch: "linear-gradient(135deg, #070b12 50%, #00e5ff 50%)", dark: true,
    fonts: "https://fonts.googleapis.com/css2?family=Unbounded:wght@600;800&family=JetBrains+Mono:wght@400;700&display=swap" },
  { id: "comic", label: "Комікс", description: "Товсті контури, яскраві плями, крапки", group: "bold", swatch: "linear-gradient(135deg, #ffd60a 50%, #e63946 50%)",
    fonts: "https://fonts.googleapis.com/css2?family=Rubik+Mono+One&family=Rubik:wght@400;700&display=swap" },
  { id: "pixel", label: "Піксель", description: "Ретро-гра у стилі 8 біт", group: "bold", swatch: "linear-gradient(135deg, #2b1f5c 50%, #ffcc00 50%)", dark: true,
    fonts: "https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Pixelify+Sans:wght@400;700&display=swap" },
  { id: "space", label: "Космос", description: "Зоряне небо й фіолетове сяйво", group: "bold", swatch: "radial-gradient(circle at 30% 30%, #a78bfa, #070420 70%)", dark: true,
    fonts: "https://fonts.googleapis.com/css2?family=Exo+2:wght@400;700;800&display=swap" },
  { id: "notebook", label: "Зошит", description: "Рукописний шрифт на аркуші в лінійку", group: "bold", swatch: "repeating-linear-gradient(#fffef6 0 6px, #9ec5ff 6px 7px)",
    fonts: "https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Comfortaa:wght@400;700&display=swap" },
  { id: "vyshyvanka", label: "Вишиванка", description: "Біла, синя й жовта, з орнаментною стрічкою", group: "bold", swatch: "linear-gradient(135deg, #1e40af 50%, #f5c518 50%)",
    fonts: "https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&family=Nunito:wght@400;600;700&display=swap" },
  { id: "veselka", label: "Веселка", description: "Райдужні градієнти й кольорові картки", group: "bold", swatch: "linear-gradient(135deg, #ff5f6d, #ffc371, #47e891, #3fa9f5, #a259ff)",
    fonts: "https://fonts.googleapis.com/css2?family=Montserrat:wght@800;900&family=Nunito:wght@400;600;700&display=swap" },
  { id: "limonad", label: "Лимонад", description: "Соковиті жовтий, лайм і рожевий", group: "bold", swatch: "linear-gradient(135deg, #d4ff3f 50%, #ff2e7e 50%)",
    fonts: "https://fonts.googleapis.com/css2?family=Rubik:wght@500;800&family=Manrope:wght@400;600;700&display=swap" },
  { id: "neonpop", label: "Неон-поп", description: "Темний фон і неонові рожевий та лайм", group: "bold", swatch: "linear-gradient(135deg, #120a24 50%, #ff3ea5 50%)", dark: true,
    fonts: "https://fonts.googleapis.com/css2?family=Russo+One&family=Manrope:wght@400;600;700&display=swap" },
  { id: "kanikuly", label: "Канікули", description: "Захід сонця над морем", group: "bold", swatch: "linear-gradient(180deg, #ff9a3c, #ff6b6b, #2ec4b6)",
    fonts: "https://fonts.googleapis.com/css2?family=Jost:wght@500;800&family=Nunito:wght@400;600;700&display=swap" },
];

export type ThemeId = string;

export const FONT_SIZES = [
  { id: "md", label: "А" },
  { id: "lg", label: "А+" },
  { id: "xl", label: "А++" },
] as const;

export type FontSizeId = (typeof FONT_SIZES)[number]["id"];

const THEME_KEY = "physlab-theme";
const FONT_KEY = "physlab-font";
const EVENT = "physlab-theme-change";

function read<T extends string>(key: string, fallback: T): T {
  try {
    return (localStorage.getItem(key) as T | null) ?? fallback;
  } catch {
    return fallback;
  }
}

/** Підключає шрифти теми (один раз) */
export function loadThemeFonts(id: string) {
  const def = THEMES.find((t) => t.id === id);
  if (!def?.fonts || document.querySelector(`link[data-theme-fonts="${id}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = def.fonts;
  link.dataset.themeFonts = id;
  document.head.appendChild(link);
}

export function applyTheme(theme: ThemeId, font: FontSizeId) {
  if (!THEMES.some((t) => t.id === theme)) theme = "light";
  loadThemeFonts(theme);
  const html = document.documentElement;
  html.setAttribute("data-theme", theme);
  html.setAttribute("data-font", font);
  // tailwind-варіант dark: працює через клас .dark
  html.classList.toggle("dark", Boolean(THEMES.find((t) => t.id === theme)?.dark));
  try {
    localStorage.setItem(THEME_KEY, theme);
    localStorage.setItem(FONT_KEY, font);
  } catch {
    /* приватний режим тощо */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Поточна тема + функції зміни; всі перемикачі на сторінці синхронні */
export function useTheme() {
  const [theme, setThemeState] = useState<ThemeId>(() =>
    typeof window === "undefined" ? "light" : read<ThemeId>(THEME_KEY, "light"),
  );
  const [font, setFontState] = useState<FontSizeId>(() =>
    typeof window === "undefined" ? "md" : read<FontSizeId>(FONT_KEY, "md"),
  );

  useEffect(() => {
    const sync = () => {
      setThemeState(read<ThemeId>(THEME_KEY, "light"));
      setFontState(read<FontSizeId>(FONT_KEY, "md"));
    };
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const setTheme = useCallback((t: ThemeId) => applyTheme(t, font), [font]);
  const setFont = useCallback((f: FontSizeId) => applyTheme(theme, f), [theme]);
  return { theme, font, setTheme, setFont };
}

const PREV_KEY = "physlab-prev-look";

/**
 * Режим для людей з вадами зору: контрастна тема + найбільший шрифт.
 * Повторне натискання повертає оформлення, яке було до того.
 */
export function useLowVision() {
  const { theme, font } = useTheme();
  const active = theme === "contrast" && font === "xl";
  const toggle = useCallback(() => {
    if (active) {
      let prev: { theme: ThemeId; font: FontSizeId } = { theme: "light", font: "md" };
      try {
        prev = JSON.parse(localStorage.getItem(PREV_KEY) ?? "") as typeof prev;
      } catch {
        /* типове */
      }
      applyTheme(prev.theme === "contrast" ? "light" : prev.theme, prev.font === "xl" ? "md" : prev.font);
    } else {
      try {
        localStorage.setItem(PREV_KEY, JSON.stringify({ theme, font }));
      } catch {
        /* ignore */
      }
      applyTheme("contrast", "xl");
    }
  }, [active, theme, font]);
  return { active, toggle };
}
