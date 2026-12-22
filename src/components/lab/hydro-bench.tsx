"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MeniscusHint, WaterColumn } from "./meniscus";

/**
 * Власна модель до лабораторної роботи № 9 (7 клас) «Гідростатичне
 * зважування тіла»: тіло на пружині, яку можна опускати у вимірювальний
 * циліндр із водою.
 *
 * Фізика (усе обчислюється в самій моделі):
 *   • рівновага: k·x = m·g − F_арх, F_арх = ρ·g·V_зануреної_частини.
 *     Пружина підібрана так, що x[см] = (m − ρV)[г] / 10 (k = g), тому
 *     довжина пружини l = l₀ + (m − f·V)/10, де f — частка зануреного
 *     об’єму тіла (0…1), а густина води 1 г/см³;
 *   • довжина пружини рухається до рівноваги із затухаючими коливаннями —
 *     зчитувати l слід, коли пружина заспокоїлась;
 *   • рівень води в циліндрі зростає на f·V_т, поки тіло занурюється.
 *
 * Керування: три стани — «Без тіла» (l₀ і V₀), «Тіло в повітрі» (l₁) та
 * «Тіло у воді» (l₂ і V). Для зчитування довжини є лупа зі шкалою лінійки.
 *
 * Режими:
 *  • звичайний — два тіла на вибір (пластилін, брелок), шкала лінійки
 *    з поділкою 0,5 см, шкала циліндра з поділкою 5 см³;
 *  • simple (учні з ООП) — одне тіло з «круглими» числами (m = 60 г,
 *    V = 40 см³: l₀ = 8, l₁ = 14, l₂ = 10 см; V₀ = 50, V = 90 см³),
 *    поділка лінійки 1 см, циліндра 10 см³, швидке заспокоєння пружини.
 */

const W = 640;
const H = 510;
const ARM_Y = 40; // нуль лінійки (місце підвісу пружини)
const SX = 250; // вісь пружини й циліндра
const PPC = 13; // пікселів на 1 см довжини
const THREAD = 110; // нитка між пружиною й тілом, px
const HC = 130; // висота стовпа води на 100 см³, px
const CYL_W = 70;
const L0 = 8; // початкова довжина пружини, см
const V0 = 50; // початковий об’єм води, см³
const RULER_CM = 20;

type Body = { id: string; name: string; m: number; V: number; kind: "clay" | "key" };

const BODIES: Body[] = [
  { id: "a", name: "Тіло 1 (пластилін)", m: 63, V: 42, kind: "clay" },
  { id: "b", name: "Тіло 2 (брелок)", m: 78, V: 26, kind: "key" },
];
const SIMPLE_BODY: Body = { id: "s", name: "Тіло", m: 60, V: 40, kind: "clay" };

type Mode = "none" | "air" | "water";

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const ease = (p: number) => p * p * (3 - 2 * p);
const side = (b: Body) => 9 * Math.cbrt(b.V);

/** Положення циліндра: «вниз» (тіло над водою) і «вгору» (тіло у воді) */
function geometry(b: Body) {
  const l1 = L0 + b.m / 10;
  const l2 = L0 + (b.m - b.V) / 10;
  const botAir = ARM_Y + l1 * PPC + THREAD + side(b);
  const botWater = ARM_Y + l2 * PPC + THREAD + side(b);
  return {
    up: botWater + 17,
    down: botAir + 10 + (HC * V0) / 100,
  };
}

type Frame = { L: number; f: number; p: number; settled: boolean };

export function HydroBench({
  simple = false,
  printable = true,
}: {
  /** Спрощений варіант для учнів з ООП */
  simple?: boolean;
  /** Потрапляє в PDF як знімок моделі */
  printable?: boolean;
}) {
  const bodies = simple ? [SIMPLE_BODY] : BODIES;
  const [bodyIdx, setBodyIdx] = useState(0);
  const body = bodies[bodyIdx];
  const [mode, setMode] = useState<Mode>("none");
  const [frame, setFrame] = useState<Frame>({ L: L0, f: 0, p: 0, settled: true });
  const S = useRef({ L: L0, v: 0, p: 0, f: 0 });
  const raf = useRef(0);
  const last = useRef(0);

  const loop = useCallback(
    (now: number) => {
      const dt = Math.min(0.05, (now - last.current) / 1000 || 0.016);
      last.current = now;
      const s = S.current;
      const geo = geometry(body);
      const hung = mode !== "none";
      const target = mode === "water" ? 1 : 0;
      const sub = 6;
      for (let k = 0; k < sub; k++) {
        const h = dt / sub;
        const dp = h / 1.6;
        s.p = target > s.p ? Math.min(target, s.p + dp) : Math.max(target, s.p - dp);
        const cylB = geo.down + (geo.up - geo.down) * ease(s.p);
        let f = 0;
        if (hung) {
          const bot = ARM_Y + s.L * PPC + THREAD + side(body);
          for (let i = 0; i < 3; i++) {
            const ys = cylB - (HC * (V0 + f * body.V)) / 100;
            f = clamp((bot - ys) / side(body), 0, 1);
          }
        }
        s.f = f;
        const leq = L0 + ((hung ? body.m : 0) - f * body.V) / 10;
        const w = 9;
        const z = simple ? 0.55 : 0.2;
        s.v += (-w * w * (s.L - leq) - 2 * z * w * s.v) * h;
        s.L += s.v * h;
      }
      const leq = L0 + ((hung ? body.m : 0) - s.f * body.V) / 10;
      const settled =
        Math.abs(s.L - leq) < 0.004 && Math.abs(s.v) < 0.02 && s.p === target;
      setFrame({ L: s.L, f: s.f, p: s.p, settled });
      if (!settled) raf.current = requestAnimationFrame(loop);
    },
    [body, mode, simple],
  );

  useEffect(() => {
    cancelAnimationFrame(raf.current);
    last.current = performance.now();
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [loop]);

  const pickBody = (i: number) => {
    cancelAnimationFrame(raf.current);
    S.current = { L: L0, v: 0, p: 0, f: 0 };
    setBodyIdx(i);
    setMode("none");
    setFrame({ L: L0, f: 0, p: 0, settled: true });
  };

  /* ---------- геометрія кадру ---------- */
  const geo = geometry(body);
  const cylB = geo.down + (geo.up - geo.down) * ease(frame.p);
  const hung = mode !== "none";
  const endY = ARM_Y + frame.L * PPC;
  const bodyTop = endY + THREAD;
  const sd = side(body);
  const Vw = V0 + frame.f * body.V;
  const waterH = (HC * Vw) / 100;

  // пружина
  const y0 = ARM_Y + 8;
  const y1 = endY - 8;
  const NCOIL = 14;
  let spring = `M ${SX} ${ARM_Y} L ${SX} ${y0}`;
  for (let i = 0; i < NCOIL; i++) {
    const y = y0 + ((y1 - y0) * (i + 0.5)) / NCOIL;
    spring += ` L ${SX + (i % 2 ? -10 : 10)} ${y.toFixed(1)}`;
  }
  spring += ` L ${SX} ${y1} L ${SX} ${endY}`;

  // шкала лінійки
  const rStep = simple ? 1 : 0.5;
  const rTicks: number[] = [];
  for (let c = 0; c <= RULER_CM + 1e-9; c += rStep) rTicks.push(Math.round(c * 10) / 10);
  // шкала циліндра
  const cStep = simple ? 10 : 5;
  const cTicks: number[] = [];
  for (let v = 0; v <= 100; v += cStep) cTicks.push(v);

  // лупа
  const zoom = simple ? 36 : 56;
  const LX = 392;
  const LY = 66;
  const LW = 226;
  const LH = 196;
  const yc = LH / 2;
  const span = yc / zoom;
  const lStep = simple ? 0.5 : 0.1;
  const lTicks: number[] = [];
  const startTick = Math.ceil((frame.L - span) / lStep - 1e-9);
  const endTick = Math.floor((frame.L + span) / lStep + 1e-9);
  for (let k = startTick; k <= endTick; k++) lTicks.push(Math.round(k * lStep * 100) / 100);

  const modeLabels: [Mode, string][] = [
    ["none", "Без тіла"],
    ["air", "Тіло в повітрі"],
    ["water", "Тіло у воді"],
  ];

  const label = `Модель: пружина на штативі. ${
    mode === "none" ? "Тіла немає." : mode === "air" ? "Тіло висить у повітрі." : "Тіло занурене у воду."
  } Довжина пружини ${frame.L.toFixed(1).replace(".", ",")} см.`;

  return (
    <div
      className="pdf-keep space-y-3 rounded-2xl border border-border bg-card p-3 sm:p-4"
      data-hydro-bench
      {...(printable ? {} : { "data-html2canvas-ignore": true })}
    >
      <svg
        data-pdf-svg
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full rounded-xl"
        role="img"
        aria-label={label}
      >
        <defs>
          <clipPath id="hb-loupe-clip">
            <rect width={LW} height={LH} rx={10} />
          </clipPath>
        </defs>
        <rect width={W} height={H} rx={14} fill="#f8fafc" />

        {/* штатив */}
        <rect x={40} y={H - 30} width={150} height={12} rx={3} fill="#6b7280" stroke="#374151" strokeWidth={1.5} />
        <rect x={96} y={22} width={10} height={H - 50} fill="#9ca3af" stroke="#374151" strokeWidth={1.5} />
        <rect x={96} y={ARM_Y - 11} width={SX + 22 - 96} height={11} rx={2} fill="#4b5563" stroke="#1f2937" strokeWidth={1.5} />

        {/* лінійка вздовж пружини: нуль — у місці підвісу */}
        <rect
          x={160}
          y={ARM_Y}
          width={30}
          height={RULER_CM * PPC}
          fill="#fde68a"
          stroke="#78350f"
          strokeWidth={1.2}
        />
        {rTicks.map((c) => {
          const whole = Math.abs(c - Math.round(c)) < 1e-6;
          return (
            <g key={c}>
              <line
                x1={190}
                y1={ARM_Y + c * PPC}
                x2={whole ? 176 : 183}
                y2={ARM_Y + c * PPC}
                stroke="#1f2937"
                strokeWidth={whole ? 1.5 : 1}
              />
              {whole && (
                <text
                  x={157}
                  y={ARM_Y + c * PPC + 4.5}
                  fontSize={13}
                  textAnchor="end"
                  fill="#1f2937"
                  fontFamily="sans-serif"
                >
                  {c}
                </text>
              )}
            </g>
          );
        })}
        <text x={175} y={ARM_Y - 16} fontSize={14} fontWeight={700} textAnchor="middle" fill="#1f2937" fontFamily="sans-serif">
          см
        </text>

        {/* лінія зчитування від кінця пружини до лінійки */}
        <line x1={190} y1={endY} x2={SX} y2={endY} stroke="#dc2626" strokeWidth={1.8} strokeDasharray="5 4" />

        {/* пружина */}
        <path d={spring} fill="none" stroke="#374151" strokeWidth={2.6} strokeLinejoin="round" />
        <line x1={SX - 13} y1={endY} x2={SX + 13} y2={endY} stroke="#dc2626" strokeWidth={3} />

        {/* нитка й тіло */}
        {hung && (
          <>
            <line x1={SX} y1={endY} x2={SX} y2={bodyTop} stroke="#374151" strokeWidth={1.6} />
            {body.kind === "clay" ? (
              <g>
                <rect
                  x={SX - sd / 2}
                  y={bodyTop}
                  width={sd}
                  height={sd}
                  rx={sd * 0.28}
                  fill="#c2410c"
                  stroke="#7c2d12"
                  strokeWidth={2}
                />
                <ellipse cx={SX - sd * 0.18} cy={bodyTop + sd * 0.25} rx={sd * 0.14} ry={sd * 0.09} fill="#fdba74" />
              </g>
            ) : (
              <g>
                <circle cx={SX} cy={bodyTop + sd / 2} r={sd / 2} fill="#9ca3af" stroke="#374151" strokeWidth={2} />
                <circle cx={SX} cy={bodyTop + sd / 2} r={sd * 0.16} fill="#f8fafc" stroke="#374151" strokeWidth={1.5} />
              </g>
            )}
          </>
        )}

        {/* циліндр із водою (поверх тіла — тіло видно крізь воду) */}
        <g transform={`translate(${SX} ${cylB})`}>
          <rect x={-60} y={0} width={120} height={9} rx={3} fill="#9ca3af" stroke="#4b5563" strokeWidth={1.2} />
          <WaterColumn x={-CYL_W / 2} w={CYL_W} y={-waterH} bottom={0} d={6} />
          <line x1={-CYL_W / 2} y1={-waterH} x2={CYL_W / 2 + 28} y2={-waterH} stroke="#dc2626" strokeWidth={1.6} strokeDasharray="5 4" />
          <path
            d={`M ${-CYL_W / 2} ${-HC - 12} L ${-CYL_W / 2} 0 L ${CYL_W / 2} 0 L ${CYL_W / 2} ${-HC - 12}`}
            fill="none"
            stroke="#1f2937"
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
          {cTicks.map((v) => {
            const major = v % 10 === 0;
            return (
              <g key={v}>
                <line
                  x1={CYL_W / 2}
                  y1={-(HC * v) / 100}
                  x2={CYL_W / 2 - (major ? 14 : 8)}
                  y2={-(HC * v) / 100}
                  stroke="#1f2937"
                  strokeWidth={major ? 1.6 : 1}
                />
                {major && v > 0 && (
                  <text
                    x={CYL_W / 2 + 5}
                    y={-(HC * v) / 100 + 4.5}
                    fontSize={13}
                    fill="#1f2937"
                    fontFamily="sans-serif"
                  >
                    {v}
                  </text>
                )}
              </g>
            );
          })}
          <text x={CYL_W / 2 + 5} y={-HC - 16} fontSize={14} fontWeight={700} fill="#1f2937" fontFamily="sans-serif">
            см³
          </text>
        </g>

        <MeniscusHint x={392} y={300} size={13} />

        {/* лупа: шкала лінійки біля кінця пружини */}
        <g transform={`translate(${LX} ${LY})`}>
          <text x={0} y={-10} fontSize={15} fontWeight={700} fill="#1f2937" fontFamily="sans-serif">
            Лупа: шкала лінійки, см
          </text>
          <rect width={LW} height={LH} rx={10} fill="#ffffff" />
          <g clipPath="url(#hb-loupe-clip)">
            <rect x={12} y={0} width={78} height={LH} fill="#fde68a" />
            {lTicks.map((c) => {
              const y = yc + (c - frame.L) * zoom;
              const whole = Math.abs(c - Math.round(c)) < 1e-6;
              const half = !whole && Math.abs(c * 2 - Math.round(c * 2)) < 1e-6;
              return (
                <g key={c}>
                  <line
                    x1={90}
                    y1={y}
                    x2={whole ? 58 : half ? 70 : 80}
                    y2={y}
                    stroke="#1f2937"
                    strokeWidth={whole ? 2 : 1.2}
                  />
                  {whole && (
                    <text x={54} y={y + 6} fontSize={17} fontWeight={700} textAnchor="end" fill="#1f2937" fontFamily="sans-serif">
                      {c}
                    </text>
                  )}
                </g>
              );
            })}
            <line x1={90} y1={yc} x2={LW - 10} y2={yc} stroke="#dc2626" strokeWidth={3} />
            <polygon points={`${LW - 10},${yc} ${LW - 24},${yc - 7} ${LW - 24},${yc + 7}`} fill="#dc2626" />
            <text x={100} y={yc - 10} fontSize={14} fontWeight={700} fill="#b91c1c" fontFamily="sans-serif">
              кінець пружини
            </text>
          </g>
          <rect width={LW} height={LH} rx={10} fill="none" stroke="#374151" strokeWidth={2} />
        </g>
      </svg>

      <div data-html2canvas-ignore className="space-y-3">
        {!simple && (
          <fieldset className="space-y-1.5">
            <legend className="text-sm font-semibold text-foreground">Тіло</legend>
            <div className="grid grid-cols-2 gap-2">
              {bodies.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={bodyIdx === i}
                  onClick={() => pickBody(i)}
                  className={`min-h-11 rounded-xl border-2 px-3 text-sm font-semibold transition ${
                    bodyIdx === i
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-muted"
                  }`}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset className="space-y-1.5">
          <legend className={`font-semibold text-foreground ${simple ? "text-base" : "text-sm"}`}>
            Що показати
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {modeLabels.map(([m, text], i) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={`rounded-2xl border-2 px-2 font-bold transition ${
                  simple ? "min-h-16 text-base" : "min-h-12 text-sm"
                } ${
                  mode === m
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                {simple ? `${i + 1}. ` : ""}
                {text}
              </button>
            ))}
          </div>
        </fieldset>

        <p
          role="status"
          aria-live="polite"
          className={`rounded-full px-4 py-2 text-center font-semibold ${
            simple ? "text-base" : "text-sm"
          } ${
            frame.settled
              ? "bg-primary/10 text-foreground"
              : "bg-accent/30 text-foreground"
          }`}
        >
          {frame.settled
            ? "Пружина заспокоїлась — можна зчитувати"
            : "Пружина коливається — зачекайте"}
        </p>
        {simple && (
          <p className="text-base text-foreground">
            Довжину пружини дивіться за лінійкою або в лупі: червона лінія
            показує кінець пружини. Об’єм води — за шкалою циліндра: червона
            лінія показує рівень води.
          </p>
        )}
      </div>
    </div>
  );
}
