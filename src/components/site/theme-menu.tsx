import { useEffect, useRef, useState } from "react";
import { Palette, Check } from "lucide-react";
import { FONT_SIZES, THEME_GROUPS, THEMES, useTheme } from "@/lib/theme";

/**
 * Кнопка «Тема» з меню: оформлення сторінки та розмір шрифту.
 * Позначена data-html2canvas-ignore — у PDF не потрапляє.
 */
export function ThemeMenu({ className = "" }: { className?: string }) {
  const { theme, font, setTheme, setFont } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${className}`} data-html2canvas-ignore>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Тема оформлення та розмір шрифту"
        className="inline-flex h-9 items-center gap-2 rounded-full border border-current/25 bg-white/10 px-3 text-sm font-medium backdrop-blur transition hover:bg-white/20"
      >
        <Palette className="size-4" />
        <span className="hidden sm:inline">Тема</span>
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-lift"
        >
          <div className="max-h-[55vh] overflow-y-auto pr-1">
            {(Object.keys(THEME_GROUPS) as (keyof typeof THEME_GROUPS)[]).map((group) => (
              <div key={group}>
                <p className="px-1 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground first:pt-0">
                  {THEME_GROUPS[group]}
                </p>
                <div className="grid gap-0.5">
                  {THEMES.filter((t) => t.group === group).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={theme === t.id}
                      onClick={() => setTheme(t.id)}
                      className={`flex items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm transition hover:bg-muted ${
                        theme === t.id ? "bg-muted" : ""
                      }`}
                    >
                      <span
                        className="size-7 shrink-0 rounded-full border border-border"
                        style={{ background: t.swatch }}
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1">
                        <span className={`block leading-tight ${theme === t.id ? "font-bold" : "font-medium"}`}>{t.label}</span>
                        <span className="block truncate text-xs text-muted-foreground">{t.description}</span>
                      </span>
                      {theme === t.id && <Check className="size-4 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 px-1 pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Розмір шрифту
          </p>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
            {FONT_SIZES.map((f) => (
              <button
                key={f.id}
                type="button"
                role="menuitemradio"
                aria-checked={font === f.id}
                onClick={() => setFont(f.id)}
                className={`rounded-lg py-1.5 text-sm font-semibold transition ${
                  font === f.id ? "bg-card shadow-card" : "text-muted-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
