import { useEffect, useRef } from "react";
import { AlertCircle, Lightbulb, Volume2 } from "lucide-react";
import { speakText, stopSpeaking, useVoiceEnabled } from "./oop-tools";

/* ================================================================== */
/*  Спливаюча підказка для учнів з ООП                                */
/*                                                                    */
/*  Велике вікно з коротким текстом. Текст озвучується одразу, як      */
/*  вікно з'явилось; кнопка «Ще раз» читає його знову.                */
/*    tone: "block" — без цього не можна йти далі (клас, прізвище);   */
/*          "soft"  — підказка, учень може піти далі без заповнення.  */
/* ================================================================== */

export type PopupSpec = {
  title: string;
  text: string;
  tone: "block" | "soft";
  primary: string;
  onPrimary?: () => void;
  secondary?: string;
  onSecondary?: () => void;
};

export function OopPopup({
  spec,
  onClose,
}: {
  spec: PopupSpec;
  onClose: () => void;
}) {
  const voice = useVoiceEnabled();
  const primaryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    speakText([spec.title, spec.text]);
    primaryRef.current?.focus();
    return () => stopSpeaking();
  }, [spec]);

  const primary = () => {
    onClose();
    spec.onPrimary?.();
  };
  const secondary = () => {
    onClose();
    spec.onSecondary?.();
  };

  const Icon = spec.tone === "block" ? AlertCircle : Lightbulb;

  return (
    <div
      data-html2canvas-ignore
      data-docx-skip
      className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/50 p-4"
      onKeyDown={(e) => {
        if (e.key === "Escape") primary();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="oop-popup-title"
        aria-describedby="oop-popup-text"
        className={`w-full max-w-md space-y-4 rounded-3xl border-4 bg-card p-5 shadow-lift sm:p-6 ${
          spec.tone === "block" ? "border-destructive" : "border-accent"
        }`}
      >
        <div className="flex items-start gap-3">
          <Icon
            className={`mt-0.5 size-9 shrink-0 ${
              spec.tone === "block" ? "text-destructive" : "text-accent-foreground"
            }`}
            aria-hidden
          />
          <div className="space-y-2">
            <p
              id="oop-popup-title"
              className="text-xl font-bold leading-snug text-foreground"
            >
              {spec.title}
            </p>
            <p
              id="oop-popup-text"
              className="text-lg leading-relaxed text-foreground"
            >
              {spec.text}
            </p>
          </div>
        </div>

        {voice && <button
          type="button"
          onClick={() => speakText([spec.title, spec.text])}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-base font-medium text-foreground hover:bg-muted"
        >
          <Volume2 className="size-5" aria-hidden /> Прочитати ще раз
        </button>}

        <div className="flex flex-col gap-2 sm:flex-row-reverse">
          <button
            ref={primaryRef}
            type="button"
            onClick={primary}
            className="min-h-14 flex-1 rounded-full bg-gradient-accent px-6 py-3 text-lg font-bold text-accent-foreground shadow-lift"
          >
            {spec.primary}
          </button>
          {spec.secondary && (
            <button
              type="button"
              onClick={secondary}
              className="min-h-14 flex-1 rounded-full border-2 border-border bg-card px-6 py-3 text-lg font-semibold text-foreground hover:bg-muted"
            >
              {spec.secondary}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
