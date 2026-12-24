import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { EyeOff, X } from "lucide-react";
import { formatDuration, type LeaveEvent } from "@/lib/leave-tracker";

/**
 * Коротке немодальне сповіщення після повернення на сторінку роботи.
 * Без звуку й озвучення, не забирає фокус; зникає саме за 2 с,
 * після кліку/дотику поза ним або клавішею Escape.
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
    : `Поза сторінкою: ${duration}. Це ${count}-й вихід. Його буде вказано в PDF.`;
  const boxRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const close = () => closeRef.current();
    const timer = window.setTimeout(close, 2000);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) close();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown, true);
    };
  }, [event.at]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      data-html2canvas-ignore
      data-docx-skip
      className="pointer-events-none fixed inset-x-0 top-3 z-[1100] flex justify-center px-3"
    >
      <div
        key={event.at}
        ref={boxRef}
        role="status"
        aria-live="polite"
        className={`leave-toast pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border-2 p-3 shadow-xl ${
          oop
            ? "border-primary bg-card text-foreground"
            : "border-amber-500 bg-amber-50 text-amber-950 dark:bg-amber-950 dark:text-amber-50"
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
