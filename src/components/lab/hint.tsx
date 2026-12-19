import { useState, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Eye, Lightbulb, ChevronDown } from "lucide-react";
import { useHints } from "./lab-form";
import { useOopLevel } from "./oop-context";

/**
 * Прихована підказка (спойлер) до питання чи завдання.
 *
 *   <Hint title="Як знайти R₀ за графіком">
 *     Продовжте пряму до перетину з віссю R…
 *   </Hint>
 *
 * Перед першим відкриттям учень бачить попередження про можливий вплив
 * на оцінку. Відкрита підказка отримує позначку «переглянуто», а внизу
 * роботи й у PDF з'являється перелік використаних підказок. Факт перегляду
 * зберігається в браузері на 30 днів (перезавантаження його не скидає).
 * Сам текст підказки в PDF не потрапляє.
 */
export function Hint({
  title = "Підказка",
  id: idProp,
  children,
}: {
  title?: string;
  /**
   * Ідентифікатор для запам'ятовування перегляду. За замовчуванням — назва
   * підказки, тож у межах роботи назви мають бути різними (або задайте id).
   */
  id?: string;
  children: ReactNode;
}) {
  const id = idProp ?? title;
  const { usedHints, markHintUsed } = useHints();
  const used = Boolean(usedHints[id]);
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const oop = useOopLevel();
  const toggle = () => {
    if (open) return setOpen(false);
    // ООП: підказка — це підтримка, відкривається вільно й не позначається
    if (!used && !oop) return setConfirming(true);
    setOpen(true);
  };

  const reveal = () => {
    markHintUsed(id, title);
    setConfirming(false);
    setOpen(true);
  };

  return (
    <div
      data-docx-skip
      className={`pdf-keep rounded-2xl border transition ${
        used
          ? "border-amber-500/60 bg-amber-50/70 dark:bg-amber-950/25"
          : "border-dashed border-accent/50 bg-surface"
      }`}
    >
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-semibold text-foreground"
      >
        {used ? (
          <Eye className="size-4 shrink-0 text-amber-600" aria-hidden />
        ) : (
          <Lightbulb className="size-4 shrink-0 text-accent" aria-hidden />
        )}
        <span className="flex-1">{title}</span>
        {used && (
          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
            переглянуто
          </span>
        )}
        <ChevronDown
          className={`pdf-hide size-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {confirming && (
        <div
          role="alertdialog"
          aria-label="Попередження перед відкриттям підказки"
          className="pdf-hide border-t border-border/70 px-4 py-3 text-sm"
        >
          <div className="flex gap-2.5 rounded-xl border border-amber-500/50 bg-amber-50 p-3 text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
            <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden />
            <div className="space-y-1">
              <p className="font-semibold">Перегляд підказки може вплинути на оцінку</p>
              <p>
                Якщо ви відкриєте підказку, у PDF роботи автоматично з'явиться
                позначка про це. Учитель урахує її за показником «рівень
                самостійності». Позначку не можна скасувати: вона зберігається
                навіть після перезавантаження сторінки.
              </p>
              <p>Спершу спробуйте впоратися самостійно.</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-full bg-gradient-accent px-4 py-1.5 text-sm font-semibold text-accent-foreground"
            >
              Спробую самостійно
            </button>
            <button
              type="button"
              onClick={reveal}
              className="rounded-full border border-border px-4 py-1.5 text-sm font-medium text-foreground hover:bg-muted"
            >
              Розумію, відкрити підказку
            </button>
          </div>
        </div>
      )}

      {open && (
        <div
          data-hint-body
          className="space-y-2 border-t border-border/70 px-4 py-3 text-sm leading-relaxed text-foreground"
        >
          {children}
        </div>
      )}
    </div>
  );
}
