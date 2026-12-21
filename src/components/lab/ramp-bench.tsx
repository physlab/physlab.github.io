"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Timer } from "lucide-react";
import { speakText } from "./oop-tools";

/**
 * Власна модель до лабораторної роботи № 1 (7 клас): кулька скочується
 * похилою площиною. Фізика — коченя кулі без ковзання, a = (5/7)·g·sin α;
 * при кожному запуску прискорення трохи змінюється (±3 %), як у реальному
 * досліді (тертя, початковий поштовх), тож результати кількох дослідів
 * відрізняються й середнє значення має сенс.
 *
 * Два режими:
 *  • звичайний (за замовчуванням) — секундоміра в моделі НЕМАЄ: час учень
 *    вимірює сам (секундомір смартфона). Кут, початок і кінець шляху
 *    задаються повзунками, довжину шляху учень знімає за лінійкою.
 *  • stopwatch + simple (учні з ООП) — є секундомір, який вмикається з
 *    початком руху й вимикається в кінці; початок шляху завжди 0, шлях
 *    обирається великими кнопками (60 / 80 / 100 см), кут фіксований.
 *
 * Лінійка вздовж площини має ціну поділки 5 см (підписи через 10 см).
 */

const W = 640;
const H = 268;
const GROUND_Y = 236;
const B_X = 576; // правий (нижній) кінець площини
const LEN_CM = 120;
const LEN_PX = 520;
const PPC = LEN_PX / LEN_CM; // пікселів на сантиметр
const THICK = 16;
const R = 12; // радіус кульки, px
const G = 9.81;

const MIN_PATH = 30; // найменший шлях, см
const SIMPLE_PATHS = [60, 80, 100];
const SIMPLE_ANGLE = 4;

type Phase = "idle" | "run" | "done";
type Run = { l: number; t: number };

const fmt = (t: number) => t.toFixed(2).replace(".", ",");

export function RampBench({
  stopwatch = false,
  simple = false,
  printable = true,
}: {
  /** Показувати секундомір, що працює разом із рухом (для учнів з ООП) */
  stopwatch?: boolean;
  /** Спрощене керування: готові значення шляху, фіксований кут */
  simple?: boolean;
  /** Потрапляє в PDF як знімок моделі */
  printable?: boolean;
}) {
  const [angle, setAngle] = useState(SIMPLE_ANGLE);
  const [start, setStart] = useState(0);
  const [finish, setFinish] = useState(simple ? 100 : 90);
  const [phase, setPhase] = useState<Phase>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [runs, setRuns] = useState<Run[]>([]);
  const raf = useRef(0);
  const plan = useRef<{ a: number; T: number }>({ a: 0, T: 0 });

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
  }, []);
  useEffect(() => stop, [stop]);

  const reset = useCallback(() => {
    stop();
    setPhase("idle");
    setElapsed(0);
  }, [stop]);

  const pathCm = finish - start;

  const run = () => {
    if (phase === "run") return;
    const eps = (Math.random() - 0.5) * 0.06;
    const a = (5 / 7) * G * Math.sin((angle * Math.PI) / 180) * (1 + eps);
    const T = Math.sqrt((2 * (pathCm / 100)) / a);
    plan.current = { a, T };
    const lMeters = pathCm / 100;
    const t0 = performance.now();
    setElapsed(0);
    setPhase("run");
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      if (t >= T) {
        setElapsed(T);
        setPhase("done");
        setRuns((r) => [...r.slice(-2), { l: lMeters, t: Math.round(T * 100) / 100 }]);
        if (stopwatch) {
          speakText(`Секундомір зупинився. Час руху ${fmt(T)} секунди.`);
        }
        return;
      }
      setElapsed(t);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  /* ---------- геометрія сцени ---------- */
  const th = (angle * Math.PI) / 180;
  const sin = Math.sin(th);
  const cos = Math.cos(th);
  const B = { x: B_X, y: GROUND_Y - THICK * cos };
  const A = { x: B.x - LEN_PX * cos, y: B.y - LEN_PX * sin };
  const Au = { x: A.x - THICK * sin, y: A.y + THICK * cos };
  const Bu = { x: B.x - THICK * sin, y: B.y + THICK * cos };

  const progressCm =
    phase === "idle"
      ? 0
      : phase === "done"
        ? pathCm
        : Math.min(pathCm, 0.5 * plan.current.a * elapsed * elapsed * 100);
  const ballX = (start + progressCm) * PPC;
  const rollDeg = ((progressCm * PPC) / R) * (180 / Math.PI);
  const shown = phase === "idle" ? 0 : phase === "done" ? plan.current.T : elapsed;

  const ticks: number[] = [];
  for (let c = 0; c <= LEN_CM; c += 5) ticks.push(c);
  const fs = simple ? 22 : 17;
  const labelEvery = simple ? 20 : 10;

  const label = `Похила площина під кутом ${angle}°. Кулька на позначці ${start} см, кінець шляху на позначці ${finish} см.`;

  return (
    <div
      className="pdf-keep space-y-3 rounded-2xl border border-border bg-card p-3 sm:p-4"
      data-ramp-bench
      {...(printable ? {} : { "data-html2canvas-ignore": true })}
    >
      <svg
        data-pdf-svg
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full rounded-xl"
        role="img"
        aria-label={label}
      >
        <rect width={W} height={H} rx={14} fill="#f8fafc" />
        {/* опора й земля */}
        <polygon
          points={`${Au.x},${Au.y} ${Bu.x},${Bu.y} ${Au.x},${GROUND_Y}`}
          fill="#e7e5e4"
          stroke="#78716c"
          strokeWidth={1.5}
        />
        <line x1={14} y1={GROUND_Y} x2={W - 14} y2={GROUND_Y} stroke="#57534e" strokeWidth={2.5} />
        {/* кут нахилу */}
        <path
          d={`M ${Bu.x - 70} ${GROUND_Y} A 70 70 0 0 1 ${Bu.x - 70 * cos} ${GROUND_Y - 70 * sin}`}
          fill="none"
          stroke="#dc2626"
          strokeWidth={2.5}
        />
        <text x={Bu.x - 120} y={GROUND_Y + 24} fontSize={20} fontWeight={700} fill="#dc2626" fontFamily="sans-serif">
          {`α = ${angle}°`}
        </text>

        {/* площина з лінійкою (локальні координати: x уздовж площини) */}
        <g transform={`translate(${A.x} ${A.y}) rotate(${angle})`}>
          <rect x={0} y={0} width={LEN_PX} height={THICK} fill="#c08a4a" stroke="#6b4423" strokeWidth={1.5} />
          {/* лінійка */}
          <line x1={0} y1={-30} x2={LEN_PX} y2={-30} stroke="#374151" strokeWidth={1.6} />
          {ticks.map((c) => (
            <g key={c}>
              <line
                x1={c * PPC}
                y1={-30}
                x2={c * PPC}
                y2={c % 10 === 0 ? -44 : -37}
                stroke="#374151"
                strokeWidth={c % 10 === 0 ? 2 : 1.3}
              />
              {c % labelEvery === 0 && (
                <text x={c * PPC} y={-50} fontSize={fs} textAnchor="middle" fill="#1f2937" fontFamily="sans-serif">
                  {c}
                </text>
              )}
            </g>
          ))}
          <text x={LEN_PX + fs * 1.4} y={-50} fontSize={fs} fill="#1f2937" fontFamily="sans-serif">
            см
          </text>

          {/* початок і кінець шляху */}
          <line x1={start * PPC} y1={-36} x2={start * PPC} y2={0} stroke="#16a34a" strokeWidth={4} />
          <line x1={finish * PPC} y1={-36} x2={finish * PPC} y2={0} stroke="#dc2626" strokeWidth={4} />
          {!simple && (
            <>
              <text x={start * PPC} y={-84} fontSize={18} fontWeight={700} textAnchor="middle" fill="#15803d" fontFamily="sans-serif">
                Початок
              </text>
              <text x={finish * PPC} y={-84} fontSize={18} fontWeight={700} textAnchor="middle" fill="#b91c1c" fontFamily="sans-serif">
                Кінець
              </text>
            </>
          )}
          {simple && (
            <text x={finish * PPC} y={-84} fontSize={22} fontWeight={700} textAnchor="middle" fill="#b91c1c" fontFamily="sans-serif">
              Кінець
            </text>
          )}
          {/* упор */}
          <rect x={finish * PPC + R} y={-30} width={11} height={30} fill="#9ca3af" stroke="#4b5563" strokeWidth={1.5} />

          {/* кулька */}
          <g transform={`translate(${ballX} ${-R})`}>
            <circle r={R} fill="#2563eb" stroke="#1e3a8a" strokeWidth={1.6} />
            <g transform={`rotate(${rollDeg})`}>
              <line x1={0} y1={0} x2={R - 2} y2={0} stroke="#bfdbfe" strokeWidth={2.5} strokeLinecap="round" />
              <circle cx={R - 5} cy={0} r={2} fill="#ffffff" />
            </g>
          </g>
        </g>
      </svg>

      <div data-html2canvas-ignore className="space-y-3">
        {stopwatch && (
          <div
            className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 ${
              phase === "run"
                ? "border-primary bg-primary/10"
                : phase === "done"
                  ? "border-destructive/60 bg-destructive/5"
                  : "border-border bg-muted/40"
            }`}
          >
            <div className="flex items-center gap-3">
              <Timer className="size-8 text-foreground" aria-hidden />
              <div>
                <p className="text-sm font-semibold text-muted-foreground">Секундомір</p>
                <p
                  className="font-mono text-4xl font-bold tabular-nums leading-none text-foreground"
                  aria-hidden
                >
                  {fmt(shown)} <span className="text-2xl">с</span>
                </p>
              </div>
            </div>
            <p
              role="status"
              aria-live="polite"
              className="rounded-full bg-card px-3 py-1.5 text-base font-bold text-foreground"
            >
              {phase === "idle" && "Чекає"}
              {phase === "run" && "Іде…"}
              {phase === "done" && `Стоп: ${fmt(plan.current.T)} с`}
            </p>
          </div>
        )}

        {simple ? (
          <fieldset className="space-y-2">
            <legend className="text-base font-semibold text-foreground">Оберіть шлях l</legend>
            <div className="grid grid-cols-3 gap-2">
              {SIMPLE_PATHS.map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={finish === p}
                  disabled={phase === "run"}
                  onClick={() => {
                    setFinish(p);
                    reset();
                  }}
                  className={`min-h-14 rounded-2xl border-2 px-3 text-lg font-bold transition disabled:opacity-50 ${
                    finish === p
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-muted"
                  }`}
                >
                  {p} см
                </button>
              ))}
            </div>
          </fieldset>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            <Slider
              label="Кут нахилу"
              min={2}
              max={8}
              step={1}
              value={angle}
              valueText={`${angle} градусів`}
              disabled={phase === "run"}
              onChange={(v) => {
                setAngle(v);
                reset();
              }}
            />
            <Slider
              label="Початок шляху"
              min={0}
              max={60}
              step={5}
              value={start}
              valueText={`позначка ${start} сантиметрів`}
              disabled={phase === "run"}
              onChange={(v) => {
                setStart(v);
                if (finish - v < MIN_PATH) setFinish(v + MIN_PATH);
                reset();
              }}
            />
            <Slider
              label="Кінець шляху"
              min={start + MIN_PATH}
              max={115}
              step={5}
              value={finish}
              valueText={`позначка ${finish} сантиметрів`}
              disabled={phase === "run"}
              onChange={(v) => {
                setFinish(v);
                reset();
              }}
            />
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={run}
            disabled={phase === "run"}
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-accent px-6 py-2.5 text-base font-bold text-accent-foreground shadow-lift disabled:opacity-60 sm:flex-none"
          >
            <Play className="size-5" aria-hidden /> Пуск
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border-2 border-border bg-card px-6 py-2.5 text-base font-semibold text-foreground hover:bg-muted sm:flex-none"
          >
            <RotateCcw className="size-5" aria-hidden /> Спочатку
          </button>
        </div>

        {stopwatch && runs.length > 0 && (
          <div className="rounded-xl bg-muted/50 px-3 py-2 text-base text-foreground">
            <p className="font-semibold">Мої спроби:</p>
            <ul className="list-inside list-decimal">
              {runs.map((r, i) => (
                <li key={i}>
                  шлях l = {String(r.l).replace(".", ",")} м, час t = {fmt(r.t)} с
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function Slider({
  label,
  min,
  max,
  step,
  value,
  valueText,
  disabled,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  valueText: string;
  disabled?: boolean;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-semibold text-foreground">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={valueText}
        onChange={(e) => onChange(Number(e.target.value))}
        className="block h-8 w-full accent-primary disabled:opacity-50"
      />
    </label>
  );
}
