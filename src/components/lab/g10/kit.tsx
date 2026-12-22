import { useEffect, useRef, useState, type ReactNode } from "react";
import { ImageCanvas } from "../lab-form";
import { Note, Section } from "../lab-shell";

/*
 * Спільні частини бланків 10 класу (лабораторні № 1–8).
 * Один бланк роботи = компонент у components/lab/g10/<робота>.tsx з пропами
 * variant + media; файли варіантів у src/labs лише передають спосіб виконання
 * і відео / симуляцію / модель.
 */

export type G10Variant = "instruments" | "video" | "phet" | "model";

/** Вступ до розділу «Експеримент»: безпека / відео / модель */
export function ExpIntro({ variant, media }: { variant: G10Variant; media?: ReactNode }) {
  return (
    <>
      {variant === "instruments" && (
        <Note>
          Суворо дотримуйтесь інструкції з безпеки. Результати вимірювань і обчислень відразу
          заносьте до таблиці.
        </Note>
      )}
      {variant === "video" && (
        <Note>
          Перегляньте відео досліду. Зупиняйте відео (пауза), щоб зчитати покази приладів, за
          потреби переглядайте фрагменти ще раз. Результати вимірювань відразу заносьте до
          таблиці.
        </Note>
      )}
      {variant === "phet" && (
        <Note>
          Виконайте дослід у симуляції PhET. Щоб розгорнути її, натисніть «На весь екран».
          Результати вимірювань відразу заносьте до таблиці.
        </Note>
      )}
      {variant === "model" && (
        <Note>
          Виконайте дослід на віртуальній моделі. Модель відтворює справжній дослід: результати
          кожного вимірювання трохи відрізняються, як і в лабораторії. Результати відразу заносьте
          до таблиці.
        </Note>
      )}
      {media}
    </>
  );
}

/** Розділ із фото установки / знімком екрана (для відео — немає) */
export function PhotoSection({ variant }: { variant: G10Variant }) {
  if (variant === "video") return null;
  const photo = variant === "instruments";
  return (
    <Section title={photo ? "Фото установки" : "Знімок екрана"}>
      <ImageCanvas
        label={photo ? "Прикріпіть фото установки" : "Прикріпіть знімок екрана з результатами досліду"}
        height={360}
        minHeight={220}
      />
    </Section>
  );
}

export const equipmentFor = (variant: G10Variant, instruments: string, model: string, phet = "") =>
  variant === "instruments"
    ? instruments
    : variant === "video"
      ? "відео досліду, калькулятор"
      : variant === "phet"
        ? `комп’ютер або смартфон з доступом до інтернету (симуляція PhET ${phet})`
        : `комп’ютер або смартфон з браузером (віртуальна модель «${model}»)`;

/* ---------------- для моделей ---------------- */

const BTN =
  "rounded-lg border-2 border-slate-500 px-3 py-2 text-sm font-medium disabled:opacity-40 " +
  "aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white";

export function ModelButton({
  children,
  onClick,
  pressed,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  pressed?: boolean;
  disabled?: boolean;
}) {
  return (
    <button type="button" className={BTN} onClick={onClick} aria-pressed={pressed} disabled={disabled}>
      {children}
    </button>
  );
}

/** Псевдовипадкове відхилення в межах ±spread (детерміноване для номера спроби) */
export function jitter(seed: number, spread: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x) - 0.5) * 2 * spread;
}

/**
 * Секундомір, яким керує учень (як на телефоні): «Старт» / «Стоп» / «Скинути».
 * Час рахується справжній, тож у результатах є похибка реакції людини.
 * externalStart — номер запуску: коли змінюється, секундомір стартує сам
 * (напр., кнопка «Відпустити кульку й запустити секундомір»).
 */
export function useStopwatch() {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const t0 = useRef(0);
  const raf = useRef(0);
  useEffect(() => {
    if (!running) return;
    const tick = () => {
      setElapsed((performance.now() - t0.current) / 1000);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [running]);
  return {
    running,
    elapsed,
    start() {
      t0.current = performance.now();
      setElapsed(0);
      setRunning(true);
    },
    stop() {
      if (!running) return;
      setElapsed((performance.now() - t0.current) / 1000);
      setRunning(false);
    },
    reset() {
      setRunning(false);
      setElapsed(0);
    },
  };
}

export function StopwatchPanel({ sw, startLabel = "Старт" }: { sw: ReturnType<typeof useStopwatch>; startLabel?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className="min-w-28 rounded-lg bg-slate-900 px-3 py-1.5 text-center font-mono text-xl font-bold text-green-300"
        aria-live="off"
      >
        {sw.elapsed.toFixed(2).replace(".", ",")} с
      </span>
      <ModelButton onClick={sw.start} disabled={sw.running}>⏱ {startLabel}</ModelButton>
      <ModelButton onClick={sw.stop} disabled={!sw.running}>■ Стоп</ModelButton>
      <ModelButton onClick={sw.reset} disabled={sw.running}>Скинути</ModelButton>
    </div>
  );
}

export const fmt = (x: number, d = 2) => x.toFixed(d).replace(".", ",");
