import { useEffect, useRef, useState } from "react";

type CordId = "normal" | "long" | "thick";
type Cord = { name: string; l0: number; k: number; limit: number; maxN: number };

// l0 у см, k у Н/м, limit (межа пружності) у Н, maxN: найбільше тягарців по 100 г
const CORDS: Record<CordId, Cord> = {
  normal: { name: "Звичайний", l0: 8, k: 43, limit: 4.5, maxN: 6 },
  long: { name: "Удвічі довший", l0: 16, k: 21.5, limit: 4.5, maxN: 4 },
  thick: { name: "Удвічі більший переріз", l0: 8, k: 86, limit: 9, maxN: 6 },
};
const SIMPLE: Cord = { name: "Гумовий шнур", l0: 8, k: 50, limit: Infinity, maxN: 3 };

const OMEGA = 9; // рад/с
const Y0 = 60; // нуль лінійки
const PX = 10; // пікселів на 1 см
const CX = 210; // вісь шнура
const RULER_X = 290;

/** Залишкове видовження, см (для довшого шнура подвоюється) */
const residual = (c: Cord, fMax: number) =>
  0.8 * Math.max(0, fMax - c.limit) * (c.l0 / 8);
/** Повна довжина в стані спокою, см. F = n Н (100 г ≈ 1 Н) */
const restLength = (c: Cord, n: number, fMax: number) =>
  c.l0 + (n * 100) / c.k + residual(c, fMax);

/** Затухаючі коливання від поточної довжини до нової */
function useSpring(target: number, zeta: number) {
  const [state, setState] = useState({ value: target, settled: true });
  const current = useRef(target);

  useEffect(() => {
    const from = current.current;
    if (Math.abs(from - target) < 0.001) return;
    const wd = OMEGA * Math.sqrt(1 - zeta * zeta);
    let start: number | null = null;
    let frame = 0;
    setState({ value: from, settled: false });

    const tick = (now: number) => {
      start ??= now;
      const t = (now - start) / 1000;
      const envelope = Math.exp(-zeta * OMEGA * t);
      const done = Math.abs(from - target) * envelope < 0.02;
      const value = done
        ? target
        : target +
          (from - target) *
            envelope *
            (Math.cos(wd * t) + ((zeta * OMEGA) / wd) * Math.sin(wd * t));
      current.current = value;
      setState({ value, settled: done });
      if (!done) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, zeta]);

  return state;
}

function cordPath(top: number, bottom: number) {
  const h = bottom - top;
  return `M ${CX} ${top} C ${CX - 3} ${top + h / 3}, ${CX + 3} ${top + (2 * h) / 3}, ${CX} ${bottom}`;
}

export function CordBench({
  simple = false,
  printable = true,
}: {
  simple?: boolean;
  printable?: boolean;
}) {
  const [cordId, setCordId] = useState<CordId>("normal");
  const [count, setCount] = useState(0);
  const [fMax, setFMax] = useState<Record<CordId, number>>({ normal: 0, long: 0, thick: 0 });
  const [mark, setMark] = useState<number | null>(null);

  const cord = simple ? SIMPLE : CORDS[cordId];
  const rest = restLength(cord, count, fMax[cordId]);
  const { value, settled } = useSpring(rest, simple ? 0.55 : 0.2);

  const length = Math.max(1, value);
  const knotY = Y0 + length * PX;
  // в ООП-режимі позначка l₀ стоїть одразу
  const markLength = simple ? cord.l0 : mark;
  // смуга тоншає під час розтягування
  const width =
    (cordId === "thick" && !simple ? 2 : 1) *
    Math.max(3, 9 * Math.sqrt(cord.l0 / Math.max(length, cord.l0)));

  const load = (n: number) => {
    const next = Math.min(cord.maxN, Math.max(0, n));
    setCount(next);
    setFMax((m) => ({ ...m, [cordId]: Math.max(m[cordId], next) }));
  };
  const chooseCord = (id: CordId) => {
    setCordId(id);
    setCount(0);
    setMark(null);
  };
  const newCord = () => {
    setCount(0);
    setMark(null);
    setFMax((m) => ({ ...m, [cordId]: 0 }));
  };

  // лупа
  const tick = simple ? 0.5 : 0.1;
  const zoom = 45; // пікселів на 1 см у лупі
  const loupeX = 500;
  const loupeY = Math.min(440, Math.max(110, knotY));
  const loupeTicks: number[] = [];
  for (let i = Math.ceil((length - 2) / tick); i * tick <= length + 2; i++) {
    if (i >= 0) loupeTicks.push(Math.round(i * tick * 10) / 10);
  }

  const rulerStep = simple ? 1 : 0.5;
  const rulerTicks = Array.from({ length: 40 / rulerStep + 1 }, (_, i) => i * rulerStep);

  const btn =
    "rounded-lg border-2 border-slate-500 px-3 py-2 font-medium disabled:opacity-40 " +
    "aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white " +
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 " +
    (simple ? "min-h-14 text-lg" : "text-sm");

  return (
    <div className="w-full max-w-2xl">
      <svg
        viewBox="0 0 640 560"
        className="h-auto w-full"
        role="img"
        aria-label={`Гумовий шнур на штативі. Тягарців: ${count}. ${
          settled ? `Довжина шнура ${length.toFixed(1)} см.` : "Шнур коливається."
        }`}
        {...(printable ? {} : { "data-html2canvas-ignore": true })}
        data-pdf-svg
        fontFamily="Arial, sans-serif"
      >
        <rect width="640" height="560" rx="12" fill="#ffffff" stroke="#94a3b8" />

        {/* штатив */}
        <rect x="40" y="530" width="150" height="16" rx="3" fill="#334155" />
        <rect x="70" y="24" width="10" height="508" fill="#64748b" />
        <rect x="70" y={Y0 - 14} width={CX - 62} height="9" rx="2" fill="#334155" />

        {/* лінійка 0–40 см */}
        <rect x={RULER_X} y={Y0 - 12} width="52" height={40 * PX + 24} fill="#fde68a" stroke="#92400e" />
        {rulerTicks.map((v) => (
          <line key={v} x1={RULER_X} x2={RULER_X + (v % 5 === 0 ? 22 : v % 1 === 0 ? 15 : 8)}
            y1={Y0 + v * PX} y2={Y0 + v * PX} stroke="#111827" strokeWidth="1" />
        ))}
        {[0, 5, 10, 15, 20, 25, 30, 35, 40].map((v) => (
          <text key={v} x={RULER_X + 26} y={Y0 + v * PX + 4} fontSize="13" fill="#111827">{v}</text>
        ))}
        <text x={RULER_X + 26} y={Y0 + 40 * PX + 28} fontSize="13" fill="#111827">см</text>

        {/* позначка l₀ */}
        {markLength !== null && (
          <g stroke="#1d4ed8" strokeWidth="2">
            <line x1={CX - 70} x2={RULER_X} y1={Y0 + markLength * PX} y2={Y0 + markLength * PX} strokeDasharray="6 5" />
            <text x={CX - 92} y={Y0 + markLength * PX + 5} fontSize="16" fill="#1d4ed8" stroke="none">l₀</text>
          </g>
        )}

        {/* шнур і вузлики */}
        <path d={cordPath(Y0, knotY)} fill="none" stroke="#7c2d12" strokeWidth={width} strokeLinecap="round" />
        <circle cx={CX} cy={Y0} r="7" fill="#431407" />

        {/* тягарці */}
        {Array.from({ length: count }, (_, i) => {
          const y = knotY + 10 + i * 32;
          return (
            <g key={i}>
              <line x1={CX} x2={CX} y1={y - 10} y2={y} stroke="#1f2937" strokeWidth="2" />
              <rect x={CX - 24} y={y} width="48" height="26" rx="4" fill="#94a3b8" stroke="#1f2937" />
              <text x={CX} y={y + 17} fontSize="12" textAnchor="middle" fill="#111827">100 г</text>
            </g>
          );
        })}
        <circle cx={CX} cy={knotY} r="7" fill="#431407" />

        {/* червона лінія від вузлика до лінійки */}
        <line x1={CX} x2={RULER_X + 52} y1={knotY} y2={knotY} stroke="#dc2626" strokeWidth="1.5" />

        {/* лупа */}
        <line x1={RULER_X + 52} y1={knotY} x2={loupeX - 90} y2={loupeY} stroke="#475569" />
        <defs>
          <clipPath id="cb-loupe-clip">
            <circle cx={loupeX} cy={loupeY} r="90" />
          </clipPath>
        </defs>
        <g clipPath="url(#cb-loupe-clip)">
          <rect x={loupeX - 90} y={loupeY - 90} width="180" height="180" fill="#fef3c7" />
          {loupeTicks.map((v) => {
            const y = loupeY + (v - length) * zoom;
            const whole = Number.isInteger(v);
            const half = Number.isInteger(v * 2);
            return (
              <g key={v}>
                <line x1={loupeX - 40} x2={loupeX - 40 + (whole ? 50 : half ? 36 : 22)} y1={y} y2={y}
                  stroke="#111827" strokeWidth={whole ? 2 : 1} />
                {whole && (
                  <text x={loupeX + 18} y={y + 6} fontSize="18" fill="#111827">{v}</text>
                )}
              </g>
            );
          })}
          <line x1={loupeX - 90} x2={loupeX + 90} y1={loupeY} y2={loupeY} stroke="#dc2626" strokeWidth="1.5" />
        </g>
        <circle cx={loupeX} cy={loupeY} r="90" fill="none" stroke="#334155" strokeWidth="6" />
      </svg>

      <p role="status" className="my-2 font-medium">
        {settled ? "Шнур заспокоївся — можна зчитувати" : "Шнур коливається — зачекайте"}
      </p>

      <div data-html2canvas-ignore className="space-y-2">
        {simple ? (
          <div className="grid grid-cols-2 gap-2">
            {["Без тягарців", "1 тягарець", "2 тягарці", "3 тягарці"].map((label, n) => (
              <button key={n} type="button" className={btn} aria-pressed={count === n} onClick={() => load(n)}>
                {label}
              </button>
            ))}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btn} disabled={count >= cord.maxN} onClick={() => load(count + 1)}>+ тягарець</button>
              <button type="button" className={btn} disabled={count === 0} onClick={() => load(count - 1)}>− тягарець</button>
              <button type="button" className={btn} disabled={count === 0} onClick={() => load(0)}>Зняти всі</button>
              <button type="button" className={btn} aria-pressed={mark !== null}
                disabled={mark === null && (count > 0 || !settled)}
                onClick={() => setMark(mark === null ? rest : null)}>Позначити l₀</button>
              <button type="button" className={btn} onClick={newCord}>Новий шнур</button>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Вибір шнура">
              {(Object.keys(CORDS) as CordId[]).map((id) => (
                <button key={id} type="button" className={btn} aria-pressed={cordId === id} onClick={() => chooseCord(id)}>
                  {CORDS[id].name}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
