import { useState } from "react";

/*
 * Модель «Важіль на штативі» (8 клас, лабораторна № 1).
 * Отвори через 2 см (1–10 з кожного боку), тягарці по 100 г (вага ≈ 1 Н).
 * Важіль нахиляється в бік більшого моменту сили; у рівновазі стоїть горизонтально.
 * Режим «Динамометр» (дослід 3): тягарці праворуч, динамометр тягне вгору в іншому отворі
 * праворуч і показує силу, потрібну для рівноваги.
 */

const STEP = 2; // см між отворами
const PX = 26; // px на отвір
const CX = 320;
const CY = 150;

type Side = { n: number; hole: number };

export function LeverBench({ simple = false }: { simple?: boolean }) {
  const [left, setLeft] = useState<Side>({ n: 1, hole: 6 });
  const [right, setRight] = useState<Side>({ n: 2, hole: 2 });
  const [dyn, setDyn] = useState(false);
  const [dynHole, setDynHole] = useState(10);

  // моменти (Н·см), вага тягарця 1 Н
  const mL = dyn ? 0 : left.n * left.hole * STEP;
  const mR = right.n * right.hole * STEP;
  const fDyn = dyn ? mR / (dynHole * STEP) : 0;
  const diff = dyn ? 0 : mR - mL; // >0 — переважує правий бік
  const angle = Math.max(-11, Math.min(11, diff * 0.6));
  const balanced = Math.abs(diff) < 1e-9;
  const L = 10 * PX + 18;

  const weights = (side: -1 | 1, s: Side) => {
    const x = side * s.hole * PX;
    return (
      <g key={side}>
        <line x1={x} y1={6} x2={x} y2={26} stroke="#111827" strokeWidth="1.5" />
        {Array.from({ length: s.n }, (_, i) => (
          <g key={i} transform={`translate(${x} ${26 + i * 24})`}>
            <rect x="-11" y="0" width="22" height="20" rx="3" fill="#b45309" stroke="#111827" strokeWidth="1.5" />
            <line x1="0" y1="20" x2="0" y2="24" stroke="#111827" strokeWidth="1.5" />
          </g>
        ))}
      </g>
    );
  };

  const btn =
    "rounded-lg border-2 border-slate-500 px-3 py-2 font-medium disabled:opacity-40 " +
    "aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white " +
    (simple ? "min-h-14 text-lg" : "text-sm");
  const B = (label: string, on: () => void, pressed?: boolean, disabled?: boolean) => (
    <button key={label} type="button" className={btn} onClick={on} aria-pressed={pressed} disabled={disabled}>
      {label}
    </button>
  );
  const stepper = (title: string, value: number, set: (v: number) => void, min: number, max: number, unit = "") => (
    <div className="flex items-center gap-2">
      <span className={simple ? "text-lg" : "text-sm"}>{title}:</span>
      <button type="button" className={btn} aria-label={`${title}: менше`} onClick={() => set(Math.max(min, value - 1))} disabled={value <= min}>−</button>
      <span className={`min-w-10 text-center font-bold ${simple ? "text-xl" : ""}`}>{value}{unit}</span>
      <button type="button" className={btn} aria-label={`${title}: більше`} onClick={() => set(Math.min(max, value + 1))} disabled={value >= max}>+</button>
    </div>
  );

  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 640 380" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={`Важіль. Ліворуч ${dyn ? "нічого" : `${left.n} тягарц. в отворі ${left.hole}`}, праворуч ${right.n} тягарц. в отворі ${right.hole}. ${
          dyn ? `Динамометр в отворі ${dynHole} показує ${fDyn.toFixed(1)} Н.` : balanced ? "Важіль у рівновазі." : "Важіль не в рівновазі."}`}>
        <rect width="640" height="380" rx="12" fill="#ffffff" stroke="#94a3b8" />
        {/* штатив */}
        <rect x="200" y="350" width="240" height="14" rx="3" fill="#64748b" />
        <rect x={CX - 5} y={CY} width="10" height="200" fill="#94a3b8" stroke="#334155" />
        {/* лінійка під важелем: відстані від осі, см */}
        <g transform="translate(0 300)">
          <rect x={CX - L} y="0" width={2 * L} height="26" fill="#fde68a" stroke="#334155" />
          {Array.from({ length: 21 }, (_, i) => i - 10).map((k) => (
            <g key={k}>
              <line x1={CX + k * PX} x2={CX + k * PX} y1="0" y2="10" stroke="#111827" />
              {k % 2 === 0 && <text x={CX + k * PX} y="22" fontSize="11" textAnchor="middle">{Math.abs(k) * STEP}</text>}
            </g>
          ))}
          <text x={CX + L + 6} y="18" fontSize="12">см</text>
        </g>

        <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${CX}px ${CY}px`, transition: "transform 0.8s ease-out" }}>
          <g transform={`translate(${CX} ${CY})`}>
            <rect x={-L} y="-7" width={2 * L} height="14" rx="4" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
            {Array.from({ length: 21 }, (_, i) => i - 10).map((k) => (
              <g key={k}>
                <circle cx={k * PX} cy="0" r="3.2" fill="#334155" />
                {k !== 0 && <text x={k * PX} y="-11" fontSize="10" textAnchor="middle" fill="#475569">{Math.abs(k)}</text>}
              </g>
            ))}
            {!dyn && weights(-1, left)}
            {weights(1, right)}
            {dyn && (
              <g transform={`translate(${dynHole * PX} 0)`}>
                <line x1="0" y1="-4" x2="0" y2="-30" stroke="#111827" strokeWidth="1.5" />
                <rect x="-13" y="-120" width="26" height="90" rx="4" fill="#e0f2fe" stroke="#111827" strokeWidth="1.5" />
                {Array.from({ length: 6 }, (_, i) => (
                  <g key={i}>
                    <line x1="-13" x2="-5" y1={-110 + i * 14} y2={-110 + i * 14} stroke="#111827" />
                    <text x="-18" y={-106 + i * 14} fontSize="9" textAnchor="end">{5 - i}</text>
                  </g>
                ))}
                <rect x="-6" y={-110 + (5 - fDyn) * 14 - 2} width="14" height="4" fill="#dc2626" style={{ transition: "y 0.6s" }} />
                <line x1="0" y1="-120" x2="0" y2="-140" stroke="#111827" strokeWidth="2" />
                <text x="18" y="-60" fontSize="13" fill="#0f172a">Н</text>
              </g>
            )}
          </g>
        </g>
        <circle cx={CX} cy={CY} r="6" fill="#dc2626" />
        <text x="20" y="30" fontSize="16" fontWeight="700" fill={balanced ? "#15803d" : "#b45309"}>
          {balanced ? "Рівновага" : diff > 0 ? "Переважує правий бік" : "Переважує лівий бік"}
        </text>
        <text x="20" y="52" fontSize="13" fill="#475569">1 тягарець — 100 г, вага ≈ 1 Н</text>
      </svg>

      <div data-html2canvas-ignore className="mt-3 space-y-3">
        {!simple && (
          <div className="flex flex-wrap gap-2">
            {B("Тягарці з двох боків", () => setDyn(false), !dyn)}
            {B("Тягарці + динамометр", () => { setDyn(true); setRight({ n: 3, hole: 6 }); }, dyn)}
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {!dyn && (
            <fieldset className="space-y-2 rounded-xl border border-border p-3">
              <legend className="px-1 font-semibold">Ліворуч</legend>
              {stepper("Тягарців", left.n, (n) => setLeft({ ...left, n }), 1, 4)}
              {stepper("Отвір", left.hole, (hole) => setLeft({ ...left, hole }), 1, 10)}
            </fieldset>
          )}
          <fieldset className="space-y-2 rounded-xl border border-border p-3">
            <legend className="px-1 font-semibold">Праворуч</legend>
            {stepper("Тягарців", right.n, (n) => setRight({ ...right, n }), 1, 4)}
            {stepper("Отвір", right.hole, (hole) => setRight({ ...right, hole }), 1, 10)}
          </fieldset>
          {dyn && (
            <fieldset className="space-y-2 rounded-xl border border-border p-3">
              <legend className="px-1 font-semibold">Динамометр (тягне вгору)</legend>
              {stepper("Отвір", dynHole, setDynHole, 1, 10)}
            </fieldset>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Номер отвору × 2 см = плече сили. Наприклад, отвір 6 — плече 12 см = 0,12 м.
        </p>
      </div>
    </div>
  );
}
