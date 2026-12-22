import { useEffect, useRef, useState } from "react";
import { ModelButton, StopwatchPanel, jitter, useStopwatch } from "./kit";

/*
 * Модель «Нитяний маятник» (10 клас, № 5). Довжина нитки 0,40–1,60 м (повзунок),
 * відхилення 6 см. Період T = 2π√(l/g)·(1 + θ²/16), g = 9,81 м/с², невелике
 * затухання. Коливання йдуть у справжньому часі — 20 коливань учень міряє сам.
 */

const G = 9.81;

export function PendulumBench() {
  const [l, setL] = useState(1.2);
  const [swinging, setSwinging] = useState(false);
  const [run, setRun] = useState(0);
  const [phi, setPhi] = useState(0);
  const sw = useStopwatch();
  const raf = useRef(0);

  const A = 0.06; // м
  const th0 = A / l;
  const T = 2 * Math.PI * Math.sqrt(l / G) * (1 + (th0 * th0) / 16) * (1 + jitter(run, 0.002));

  useEffect(() => {
    if (!swinging) return;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      setPhi(th0 * Math.exp(-t / 400) * Math.cos((2 * Math.PI * t) / T));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [swinging, T, th0]);

  const S = 200; // px на метр
  const P = { x: 300, y: 40 };
  const bx = P.x + Math.sin(swinging ? phi : 0) * l * S;
  const by = P.y + Math.cos(swinging ? phi : 0) * l * S;

  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 640 400" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={`Нитяний маятник. ${swinging ? "Маятник коливається." : "Маятник у положенні рівноваги."}`}>
        <rect width="640" height="400" rx="12" fill="#ffffff" stroke="#94a3b8" />
        <rect x="120" y="20" width="10" height="370" fill="#94a3b8" />
        <rect x="120" y="34" width={P.x - 114} height="8" fill="#64748b" />
        <rect x="80" y="384" width="120" height="10" rx="3" fill="#64748b" />
        {/* шкала довжини: від точки підвісу */}
        <rect x={P.x + 40} y={P.y} width="28" height={1.7 * S} fill="#fde68a" stroke="#334155" />
        {Array.from({ length: 171 }, (_, i) => i).map((cm) => (
          <g key={cm}>
            <line x1={P.x + 40} x2={P.x + 40 + (cm % 10 === 0 ? 14 : cm % 5 === 0 ? 9 : 5)} y1={P.y + (cm * S) / 100} y2={P.y + (cm * S) / 100} stroke="#111827" strokeWidth="0.6" />
            {cm % 10 === 0 && <text x={P.x + 72} y={P.y + (cm * S) / 100 + 4} fontSize="9">{cm}</text>}
          </g>
        ))}
        <text x={P.x + 40} y={P.y - 6} fontSize="10">см</text>
        <line x1={P.x} y1={P.y} x2={bx} y2={by} stroke="#111827" strokeWidth="1.3" />
        <circle cx={P.x} cy={P.y} r="3" fill="#111827" />
        <circle cx={bx} cy={by} r="9" fill="#94a3b8" stroke="#111827" strokeWidth="1.5" />
        <line x1={P.x} x2={P.x} y1={P.y + l * S + 14} y2={P.y + l * S + 26} stroke="#dc2626" strokeWidth="2" />
        <text x="20" y="28" fontSize="13" fill="#475569">Відхилення кульки — 6 см</text>
      </svg>

      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <div className="flex flex-wrap gap-2">
          <ModelButton onClick={() => { setRun((r) => r + 1); setSwinging(true); }} disabled={swinging}>Відхилити й відпустити</ModelButton>
          <ModelButton onClick={() => setSwinging(false)} disabled={!swinging}>Зупинити маятник</ModelButton>
        </div>
        <StopwatchPanel sw={sw} />
        <p className="text-sm text-muted-foreground">Запустіть секундомір, коли кулька в крайньому положенні, і зупиніть після 20 коливань.</p>
        <label className="flex flex-wrap items-center gap-2 text-sm">
          Довжина нитки:
          <input type="range" min={0.4} max={1.6} step={0.01} value={l} disabled={swinging}
            onChange={(e) => setL(Number(e.target.value))} className="w-56" />
        </label>
      </div>
    </div>
  );
}
