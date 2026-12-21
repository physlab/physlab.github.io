import { useEffect } from "react";
import { createPortal } from "react-dom";
import { EyeOff, X } from "lucide-react";
import { formatDuration, type LeaveEvent } from "@/lib/leave-tracker";
import { speakText } from "@/components/lab/oop-tools";

/**
 * Помітне сповіщення після повернення на сторінку роботи.
 * Не зникає саме — учень закриває його кнопкою «Зрозуміло».
 * В ООП-варіанті — м'якше: без «здригання» й без слів про оцінку, озвучується.
 */
export function LeaveToast({
  event,
  count,
  oop,
  onClose,
}: {
  event: LeaveEvent;
  count: number;
  oop: number;
  onClose: () => void;
}) {
  const duration = formatDuration(event.ms);
  const title = oop ? "Ви повернулися до роботи" : "Ви залишали сторінку роботи";
  const text = oop
    ? `Вас не було ${duration}. Продовжуйте роботу з того місця, де зупинилися.`
    : `Поза сторінкою: ${duration}. Це ${count}-й вихід. Його буде вказано в PDF, і вчитель може врахувати це під час оцінювання.`;

  useEffect(() => {
    if (oop) speakText([title, text]);
  }, [event.at, oop, title, text]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      data-html2canvas-ignore
      data-docx-skip
      className="pointer-events-none fixed inset-x-0 top-3 z-[1100] flex justify-center px-3"
    >
      <div
        key={event.at}
        role="alert"
        aria-live="assertive"
        className={`leave-toast pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border-2 p-4 shadow-2xl ${
          oop
            ? "border-primary bg-card text-foreground"
            : "leave-toast--warn border-amber-500 bg-amber-50 text-amber-950 dark:bg-amber-950 dark:text-amber-50"
        }`}
      >
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
            oop ? "bg-primary/10 text-primary" : "bg-amber-500 text-white"
          }`}
        >
          <EyeOff className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className={`font-display font-semibold ${oop ? "text-lg" : "text-base"}`}>{title}</p>
          <p className={`mt-1 leading-snug ${oop ? "text-base" : "text-sm"}`}>{text}</p>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className={`mt-3 rounded-xl px-4 py-2 text-sm font-semibold ${
              oop ? "bg-primary text-primary-foreground" : "bg-amber-600 text-white hover:bg-amber-700"
            }`}
          >
            Зрозуміло
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрити"
          className="rounded-lg p-1 opacity-60 hover:opacity-100"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </div>,
    document.body,
  );
}
