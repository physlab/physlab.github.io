import { useEffect, useRef, useState } from "react";
import { ModelButton, StopwatchPanel, fmt, jitter, useStopwatch } from "./kit";

/*
 * Модель «Конічний маятник» (10 клас, № 2). Кулька масою 100 г на нитці 55 см
 * рівномірно обертається над одним із кіл (8, 10, 11 см):
 * T = 2π√(h/g), h = √(L² − r²). Динамометр показує рівнодійну F = mg·r/h (±3 %).
 */

const G = 9.81;
const L = 0.55;
const M = 0.1;
const RADII = [0.08, 0.1, 0.11];

export function CircleBench() {
  const [ri, setRi] = useState(1);
  const [spinning, setSpinning] = useState(false);
  const [mass, setMass] = useState(false);
  const [dyn, setDyn] = useState<number | null>(null);
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState(0);
  const sw = useStopwatch();
  const raf = useRef(0);

  const r = RADII[ri];
  const h = Math.sqrt(L * L - r * r);
  const T = 2 * Math.PI * Math.sqrt(h / G) * (1 + jitter(run, 0.01));

  useEffect(() => {
    if (!spinning) return;
    const t0 = performance.now();
    const tick = (now: number) => {
      setPhase(((now - t0) / 1000 / T) * 2 * Math.PI);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [spinning, T]);

  // вигляд згори (аркуш із колами) і збоку
  const TOP = { x: 460, y: 190 }, SC = 900; // px на метр
  const bx = TOP.x + Math.cos(phase) * r * SC, by = TOP.y + Math.sin(phase) * r * SC;
  const SIDE = { x: 170, y: 40 }, SS = 420;
  const sx = SIDE.x + Math.cos(phase) * r * SS, sy = SIDE.y + h * SS;

  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 640 360" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={`Конічний маятник над колом радіусом ${Math.round(r * 100)} см. ${spinning ? "Кулька обертається." : "Кулька нерухома."}${dyn !== null ? ` Динамометр: ${fmt(dyn, 3)} Н.` : ""}${mass ? " Терези: 100 г." : ""}`}>
        <rect width="640" height="360" rx="12" fill="#ffffff" stroke="#94a3b8" />
        <text x="20" y="26" fontSize="13" fill="#475569">Вигляд збоку</text>
        <text x="350" y="26" fontSize="13" fill="#475569">Вигляд згори: аркуш із колами</text>
        {/* збоку */}
        <rect x="40" y="30" width="8" height="300" fill="#94a3b8" />
        <rect x="40" y="34" width={SIDE.x - 34} height="6" fill="#64748b" />
        <rect x="20" y="326" width="80" height="10" rx="3" fill="#64748b" />
        <line x1={SIDE.x - 120} x2={SIDE.x + 120} y1={SIDE.y + h * SS + 12} y2={SIDE.y + h * SS + 12} stroke="#cbd5e1" strokeWidth="3" />
        <line x1={SIDE.x} y1={SIDE.y} x2={spinning ? sx : SIDE.x} y2={spinning ? sy : SIDE.y + L * SS} stroke="#111827" strokeWidth="1.3" />
        <circle cx={spinning ? sx : SIDE.x} cy={spinning ? sy : SIDE.y + L * SS} r="8" fill="#2563eb" stroke="#111827" />
        {/* згори */}
        <rect x={TOP.x - 130} y={TOP.y - 130} width="260" height="260" fill="#f8fafc" stroke="#cbd5e1" />
        {RADII.map((R, i) => (
          <g key={R}>
            <circle cx={TOP.x} cy={TOP.y} r={R * SC} fill="none" stroke={i === ri ? "#2563eb" : "#94a3b8"} strokeWidth={i === ri ? 2 : 1} />
            <text x={TOP.x + R * SC + 3} y={TOP.y - 4 - i * 10} fontSize="10" fill="#475569">{Math.round(R * 100)} см</text>
          </g>
        ))}
        <circle cx={TOP.x} cy={TOP.y} r="2.5" fill="#111827" />
        <circle cx={spinning ? bx : TOP.x} cy={spinning ? by : TOP.y} r="8" fill="#2563eb" stroke="#111827" />
        {/* прилади */}
        {mass && (
          <g>
            <rect x="200" y="290" width="120" height="44" rx="6" fill="#0f172a" />
            <text x="260" y="320" fontSize="20" fontFamily="'Courier New', monospace" fill="#86efac" textAnchor="middle">100 г</text>
          </g>
        )}
        {dyn !== null && (
          <g>
            <rect x="200" y="240" width="140" height="44" rx="6" fill="#0f172a" />
            <text x="270" y="270" fontSize="20" fontFamily="'Courier New', monospace" fill="#86efac" textAnchor="middle">{fmt(dyn, 3)} Н</text>
            <text x="200" y="234" fontSize="11" fill="#475569">динамометр (кулька відведена на r)</text>
          </g>
        )}
      </svg>

      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm">Коло:</span>
          {RADII.map((R, i) => (
            <ModelButton key={R} onClick={() => { setRi(i); setSpinning(false); setDyn(null); }} pressed={ri === i}>{Math.round(R * 100)} см</ModelButton>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <ModelButton onClick={() => { setRun((x) => x + 1); setSpinning(true); setDyn(null); }} disabled={spinning}>Розкрутити маятник</ModelButton>
          <ModelButton onClick={() => setSpinning(false)} disabled={!spinning}>Зупинити</ModelButton>
          <ModelButton onClick={() => setMass(!mass)} pressed={mass}>Зважити кульку</ModelButton>
          <ModelButton onClick={() => { setSpinning(false); setDyn(((M * G * r) / h) * (1 + jitter(run * 7 + ri, 0.03))); }}>
            Виміряти динамометром
          </ModelButton>
        </div>
        <StopwatchPanel sw={sw} />
        <p className="text-sm text-muted-foreground">Запустіть секундомір, коли кулька проходить обрану точку кола, і зупиніть після 10 повних обертів.</p>
      </div>
    </div>
  );
}
