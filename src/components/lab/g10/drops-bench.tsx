import { useEffect, useRef, useState } from "react";
import { ModelButton } from "./kit";

/*
 * Модель «Метод відриву крапель» (10 клас, № 8). Шприц на 2 мл (поділка 0,1 мл),
 * внутрішній діаметр вихідного отвору 2,2 мм. Об’єм краплі V₀ = σπd / (ρg), у кожному
 * досліді ±4 % (нерівномірне натискання). Рідини: вода 20 °C, вода 60 °C, мильна вода.
 * Лічильника крапель немає — учень рахує сам.
 */

const D = 0.0022;
const LIQUIDS = {
  w20: { name: "вода, 20 °C", sigma: 0.0728, rho: 998 },
  w60: { name: "вода, 60 °C", sigma: 0.0662, rho: 983 },
  soap: { name: "мильна вода", sigma: 0.035, rho: 1000 },
} as const;
type LiqKey = keyof typeof LIQUIDS;

export function DropsBench() {
  const [liq, setLiq] = useState<LiqKey>("w20");
  const [vol, setVol] = useState(2); // мл у шприці
  const [factor, setFactor] = useState(1);
  const [dropY, setDropY] = useState<number | null>(null);
  const [auto, setAuto] = useState(false);
  const [caliper, setCaliper] = useState(false);
  const timer = useRef(0);

  const L = LIQUIDS[liq];
  const v0 = ((L.sigma * Math.PI * D) / (L.rho * 9.81)) * 1e6 * factor; // мл

  const drip = () => {
    setVol((v) => {
      if (v <= 0.0001) return 0;
      setDropY(0);
      return Math.max(0, v - v0);
    });
  };
  useEffect(() => {
    if (dropY === null) return;
    const id = window.setTimeout(() => setDropY((y) => (y === null || y > 140 ? null : y + 20)), 30);
    return () => window.clearTimeout(id);
  }, [dropY]);
  useEffect(() => {
    if (!auto) return;
    timer.current = window.setInterval(drip, 700);
    return () => window.clearInterval(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, v0]);
  useEffect(() => {
    if (vol <= 0 && auto) setAuto(false);
  }, [vol, auto]);

  const refill = () => {
    setAuto(false);
    setVol(2);
    setFactor(1 + (Math.random() - 0.5) * 0.08);
  };

  // шприц: 2 мл = 200 px
  const SX = 250, ST = 60, SH = 200, SW = 44;
  const level = ST + (2 - vol) * (SH / 2);

  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 640 420" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={`Шприц: ${vol <= 0 ? "порожній" : "з рідиною"}. Рідина: ${L.name}.${caliper ? " Штангенциркуль: 2,20 мм." : ""}`}>
        <rect width="640" height="420" rx="12" fill="#ffffff" stroke="#94a3b8" />
        {/* поршень */}
        <rect x={SX + 6} y={level - 70} width={SW - 12} height="62" fill="#e2e8f0" stroke="#334155" />
        <rect x={SX - 10} y={level - 78} width={SW + 20} height="10" rx="3" fill="#94a3b8" stroke="#334155" />
        <rect x={SX + 2} y={level - 8} width={SW - 4} height="8" fill="#1f2937" />
        {/* корпус і рідина */}
        <rect x={SX + 2} y={level} width={SW - 4} height={ST + SH - level} fill="#bae6fd" />
        <rect x={SX} y={ST} width={SW} height={SH} fill="none" stroke="#334155" strokeWidth="2.5" />
        <rect x={SX - 16} y={ST - 4} width={SW + 32} height="8" rx="3" fill="#cbd5e1" stroke="#334155" />
        {/* шкала 0–2 мл, поділка 0,1 мл (0 — біля носика) */}
        {Array.from({ length: 21 }, (_, i) => i / 10).map((ml) => {
          const y = ST + SH - ml * (SH / 2);
          return (
            <g key={ml}>
              <line x1={SX + SW} x2={SX + SW - (Math.round(ml * 10) % 5 === 0 ? 16 : 8)} y1={y} y2={y} stroke="#111827" strokeWidth="1" />
              {Math.round(ml * 10) % 5 === 0 && <text x={SX + SW + 6} y={y + 4} fontSize="11">{String(ml).replace(".", ",")}</text>}
            </g>
          );
        })}
        <text x={SX + SW + 6} y={ST - 10} fontSize="11">мл</text>
        {/* носик */}
        <path d={`M${SX + SW / 2 - 6} ${ST + SH} v22 h12 v-22`} fill="#e2e8f0" stroke="#334155" />
        {vol > 0 && <ellipse cx={SX + SW / 2} cy={ST + SH + 28} rx="6" ry="6" fill="#7dd3fc" />}
        {dropY !== null && <ellipse cx={SX + SW / 2} cy={ST + SH + 40 + dropY} rx="6" ry="7" fill="#38bdf8" />}
        {/* склянка */}
        <path d={`M${SX - 20} 370 l6 40 h${SW + 28} l6 -40`} fill="#e0f2fe" stroke="#334155" />
        {caliper && (
          <g>
            <rect x="400" y="80" width="200" height="60" rx="8" fill="#cbd5e1" stroke="#334155" />
            <rect x="420" y="92" width="160" height="34" rx="4" fill="#0f172a" />
            <text x="570" y="117" fontSize="22" fontFamily="'Courier New', monospace" fill="#86efac" textAnchor="end">2,20 mm</text>
            <text x="400" y="160" fontSize="12" fill="#475569">штангенциркуль: внутрішній діаметр носика</text>
          </g>
        )}
        <text x="20" y="28" fontSize="13" fill="#475569">Рідина: {L.name}</text>
      </svg>

      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <div className="flex flex-wrap gap-2">
          <ModelButton onClick={refill} disabled={auto}>Набрати 2 мл (новий дослід)</ModelButton>
          <ModelButton onClick={drip} disabled={auto || vol <= 0}>Натиснути на поршень (одна крапля)</ModelButton>
          <ModelButton onClick={() => setAuto(!auto)} pressed={auto} disabled={vol <= 0}>{auto ? "Зупинити" : "Капати повільно"}</ModelButton>
          <ModelButton onClick={() => setCaliper(!caliper)} pressed={caliper}>Штангенциркуль</ModelButton>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>Рідина:</span>
          {(Object.keys(LIQUIDS) as LiqKey[]).map((k) => (
            <ModelButton key={k} onClick={() => { setLiq(k); refill(); }} pressed={liq === k}>{LIQUIDS[k].name}</ModelButton>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">Рахуйте краплі самі — лічильника немає, як і в справжньому досліді.</p>
      </div>
    </div>
  );
}
