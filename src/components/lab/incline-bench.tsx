import { useEffect, useMemo, useState } from "react";

/*
 * Модель «Похила площина» (8 клас, лабораторна № 2).
 * Довжина площини l = 0,6 м, висоту h змінюють (0,10–0,30 м).
 * Брусок 1,2 Н, тягарці по 1 Н. Коефіцієнт тертя ≈ 0,3 (кожен запуск ±3 %),
 * тому сила тяги F = P(sin α + μ cos α) і ККД < 100 %.
 */

const LEN = 0.6;
const PB = 1.2;
const MU = 0.3;
const SCALE = 700; // px на метр

export function InclineBench({ simple = false }: { simple?: boolean }) {
  const [h, setH] = useState(0.2);
  const [n, setN] = useState(0);
  const [mode, setMode] = useState<"rest" | "weigh" | "pull">("rest");
  const [run, setRun] = useState(0);
  const [moving, setMoving] = useState(false);

  const P = PB + n;
  const sin = h / LEN;
  const cos = Math.sqrt(1 - sin * sin);
  const noise = useMemo(() => 1 + (((run * 9301 + 49297) % 233280) / 233280 - 0.5) * 0.06, [run]);
  const F = P * (sin + MU * noise * cos);

  useEffect(() => {
    if (mode !== "pull") return;
    setMoving(true);
    const t = setTimeout(() => setMoving(false), 2200);
    return () => clearTimeout(t);
  }, [mode, run]);

  // геометрія: нижній кінець (x0, y0), верхній — по довжині LEN
  const x0 = 120;
  const y0 = 330;
  const dx = LEN * cos * SCALE;
  const dy = h * SCALE;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const pos = mode === "pull" ? 0.55 : 0.12; // частка довжини
  const bx = x0 + dx * pos;
  const by = y0 - dy * pos;

  const btn =
    "rounded-lg border-2 border-slate-500 px-3 py-2 font-medium disabled:opacity-40 " +
    "aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white " +
    (simple ? "min-h-14 text-lg" : "text-sm");
  const B = (label: string, on: () => void, pressed?: boolean, disabled?: boolean) => (
    <button key={label} type="button" className={btn} onClick={on} aria-pressed={pressed} disabled={disabled}>
      {label}
    </button>
  );

  const dynamo = (x: number, y: number, rot: number, value: number) => (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x="0" y="-12" width="120" height="24" rx="5" fill="#e0f2fe" stroke="#111827" strokeWidth="1.5" />
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <line x1={10 + i * 20} x2={10 + i * 20} y1="-12" y2="-4" stroke="#111827" />
          <text x={10 + i * 20} y="8" fontSize="9" textAnchor="middle">{i}</text>
        </g>
      ))}
      <rect x={8 + value * 20} y="-11" width="4" height="22" fill="#dc2626" style={{ transition: "x 0.6s" }} />
      <text x="126" y="5" fontSize="11">Н</text>
    </g>
  );

  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 640 400" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={`Похила площина: довжина 0,6 м, висота ${h.toFixed(2)} м. ${
          mode === "weigh" ? `Динамометр показує вагу ${P.toFixed(1)} Н.` : mode === "pull" ? (moving ? "Брусок рухається." : `Сила тяги ${F.toFixed(2)} Н.`) : ""}`}>
        <rect width="640" height="400" rx="12" fill="#ffffff" stroke="#94a3b8" />
        <rect x="40" y={y0} width="560" height="12" fill="#b08a5a" />
        {/* штатив і площина */}
        <rect x={x0 + dx + 8} y={y0 - dy - 20} width="10" height={dy + 20} fill="#94a3b8" stroke="#334155" />
        <polygon points={`${x0},${y0} ${x0 + dx},${y0 - dy} ${x0 + dx},${y0 - dy + 10} ${x0},${y0 + 0}`} fill="#d6a76c" stroke="#334155" strokeWidth="2" />
        <line x1={x0} y1={y0} x2={x0 + dx} y2={y0 - dy} stroke="#334155" strokeWidth="3" />
        {/* розміри */}
        <line x1={x0 + dx + 30} y1={y0} x2={x0 + dx + 30} y2={y0 - dy} stroke="#2563eb" strokeWidth="2" />
        <text x={x0 + dx + 36} y={y0 - dy / 2} fontSize="14" fill="#2563eb">h = {h.toFixed(2).replace(".", ",")} м</text>
        <text x={x0 + dx / 2 - 40} y={y0 - dy / 2 - 26} fontSize="14" fill="#2563eb" transform={`rotate(${-ang} ${x0 + dx / 2} ${y0 - dy / 2})`}>
          l = 0,6 м
        </text>

        {mode === "weigh" ? (
          <g>
            {dynamo(520, 60, 90, P)}
            <rect x="500" y="200" width="40" height="30" rx="3" fill="#f59e0b" stroke="#111827" strokeWidth="2" />
            {Array.from({ length: n }, (_, i) => (
              <rect key={i} x={506 + i * 10} y={188} width="9" height="12" fill="#b45309" stroke="#111827" />
            ))}
            <line x1="520" y1="180" x2="520" y2="188" stroke="#111827" />
          </g>
        ) : (
          <g style={{ transform: `translate(${bx}px, ${by}px) rotate(${-ang}deg)`, transition: "transform 2s linear" }}>
            <rect x="-20" y="-30" width="40" height="30" rx="3" fill="#f59e0b" stroke="#111827" strokeWidth="2" />
            {Array.from({ length: n }, (_, i) => (
              <rect key={i} x={-15 + i * 10} y={-42} width="9" height="12" fill="#b45309" stroke="#111827" />
            ))}
            {mode === "pull" && (
              <>
                <line x1="20" y1="-15" x2="40" y2="-15" stroke="#111827" strokeWidth="1.5" />
                {dynamo(40, -15, 0, F)}
              </>
            )}
          </g>
        )}
        <text x="20" y="30" fontSize="14" fill="#475569">Брусок 1,2 Н, тягарець 1 Н</text>
        {mode === "pull" && (
          <text x="20" y="52" fontSize="15" fontWeight="700" fill={moving ? "#b45309" : "#15803d"}>
            {moving ? "Рухається рівномірно — читайте динамометр" : "Брусок угорі"}
          </text>
        )}
      </svg>

      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <div className="flex flex-wrap gap-2">
          {B("Зважити брусок", () => setMode("weigh"), mode === "weigh")}
          {B("Тягнути вгору площиною", () => { setMode("pull"); setRun((r) => r + 1); }, mode === "pull")}
          {B("Поставити внизу", () => setMode("rest"), mode === "rest")}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={simple ? "text-lg" : "text-sm"}>Тягарців на бруску:</span>
          {[0, 1, 2, 3].map((k) => B(String(k), () => { setN(k); setMode("rest"); }, n === k))}
        </div>
        {!simple && (
          <label className="flex flex-wrap items-center gap-2 text-sm">
            Висота площини h:
            <input type="range" min={0.1} max={0.3} step={0.05} value={h}
              onChange={(e) => { setH(Number(e.target.value)); setMode("rest"); }} className="w-48" />
            <b>{h.toFixed(2).replace(".", ",")} м</b>
          </label>
        )}
      </div>
    </div>
  );
}
