import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Palette, Check } from "lucide-react";
import { FONT_SIZES, THEME_GROUPS, THEMES, useTheme } from "@/lib/theme";

/**
 * Кнопка «Тема» з меню: оформлення сторінки та розмір шрифту.
 * Позначена data-html2canvas-ignore — у PDF не потрапляє.
 *
 * Список відкривається в порталі (окремий шар у <body>) з position: fixed:
 * шапки сторінок мають overflow-hidden, а вміст нижче малюється поверх них,
 * тож усередині шапки список ховався б за картками сторінки.
 */
export function ThemeMenu({ className = "" }: { className?: string }) {
  const { theme, font, setTheme, setFont } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; right: number; maxH: number } | null>(null);

  // Положення списку під кнопкою (перераховується при прокрутці й зміні розміру)
  const place = useCallback(() => {
    const r = buttonRef.current?.getBoundingClientRect();
    if (!r) return;
    const top = r.bottom + 8;
    setPos({
      top,
      right: Math.max(8, window.innerWidth - r.right),
      maxH: Math.max(200, window.innerHeight - top - 12),
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent) {
        if (e.key === "Escape") {
          setOpen(false);
          buttonRef.current?.focus();
        }
        return;
      }
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !menuRef.current?.contains(t)) setOpen(false);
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
        ref={buttonRef}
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
      {open && pos && createPortal(
        <div
          ref={menuRef}
          role="menu"
          aria-label="Тема оформлення"
          data-html2canvas-ignore
          data-docx-skip
          style={{ position: "fixed", top: pos.top, right: pos.right, maxHeight: pos.maxH }}
          className="z-[1000] flex w-72 max-w-[calc(100vw-1rem)] flex-col rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-lift"
        >
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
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
        </div>,
        document.body,
      )}
    </div>
  );
}
