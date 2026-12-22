import { useEffect, useRef, useState } from "react";
import { ModelButton, StopwatchPanel, jitter, useStopwatch } from "./kit";

/*
 * Модель «Зв’язані тіла» (10 клас, № 3). Дерев’яний брусок m₁ на дерев’яному столі,
 * нитка через нерухомий блок, тягарець m₂ = 100 г. μ ≈ 0,27 (кожен запуск ±3 %):
 * a = (m₂ − μm₁)g / (m₁ + m₂). Секундомір стартує з рухом, зупиняє учень.
 */

const G = 9.81;
const M2 = 0.1;
const MASSES = [0.15, 0.2, 0.25];

export function ConnectedBench() {
  const [m1, setM1] = useState(0.2);
  const [H, setH] = useState(0.6);
  const [run, setRun] = useState(0);
  const [x, setX] = useState(0);
  const [state, setState] = useState<"ready" | "moving" | "down">("ready");
  const [weigh, setWeigh] = useState(false);
  const sw = useStopwatch();
  const raf = useRef(0);

  const mu = 0.27 * (1 + jitter(run, 0.03));
  const a = ((M2 - mu * m1) * G) / (m1 + M2);

  useEffect(() => {
    if (state !== "moving") return;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      const d = (a * t * t) / 2;
      if (d >= H) {
        setX(H);
        setState("down");
        return;
      }
      setX(d);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [state, a, H]);

  const release = () => {
    setRun((r) => r + 1);
    setX(0);
    setState("moving");
    sw.start();
  };
  const back = () => {
    cancelAnimationFrame(raf.current);
    setX(0);
    setState("ready");
    sw.reset();
  };

  const S = 300; // px на метр
  const TABLE_Y = 80, EDGE = 470, FLOOR = 340;
  const blockX = 80 + x * S;
  const weightTop = FLOOR - H * S - 24 + x * S;
  const bw = 60 + (m1 - 0.15) * 200;

  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 640 380" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={`Брусок на столі, тягарець над підлогою. ${state === "down" ? "Тягарець торкнувся підлоги." : state === "moving" ? "Тіла рухаються." : "Тіла нерухомі."}${weigh ? ` Терези: брусок ${Math.round(m1 * 1000)} г, тягарець 100 г.` : ""}`}>
        <rect width="640" height="380" rx="12" fill="#ffffff" stroke="#94a3b8" />
        {/* стіл */}
        <rect x="40" y={TABLE_Y} width={EDGE - 40} height="14" fill="#c8a06a" stroke="#7c5a2a" />
        <rect x="60" y={TABLE_Y + 14} width="12" height={FLOOR - TABLE_Y - 14} fill="#a47c48" />
        <rect x={EDGE - 30} y={TABLE_Y + 14} width="12" height={FLOOR - TABLE_Y - 14} fill="#a47c48" />
        <rect x="20" y={FLOOR} width="600" height="12" fill="#94a3b8" />
        {/* блок */}
        <rect x={EDGE - 4} y={TABLE_Y - 8} width="22" height="8" fill="#64748b" />
        <circle cx={EDGE + 14} cy={TABLE_Y - 14} r="14" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
        {/* брусок */}
        <rect x={blockX} y={TABLE_Y - 36} width={bw} height="36" rx="3" fill="#d6b98a" stroke="#7c5a2a" strokeWidth="2" />
        <text x={blockX + bw / 2} y={TABLE_Y - 14} fontSize="14" textAnchor="middle">1</text>
        {/* нитка */}
        <line x1={blockX + bw} y1={TABLE_Y - 28} x2={EDGE + 14} y2={TABLE_Y - 28} stroke="#111827" strokeWidth="1.2" />
        <line x1={EDGE + 28} y1={TABLE_Y - 14} x2={EDGE + 28} y2={weightTop} stroke="#111827" strokeWidth="1.2" />
        {/* тягарець */}
        <rect x={EDGE + 16} y={weightTop} width="24" height="24" rx="2" fill="#475569" stroke="#111827" />
        <text x={EDGE + 28} y={weightTop + 16} fontSize="12" textAnchor="middle" fill="#fff">2</text>
        {/* лінійка */}
        <g>
          <rect x={EDGE + 60} y={FLOOR - 0.9 * S} width="26" height={0.9 * S} fill="#fde68a" stroke="#334155" />
          {Array.from({ length: 91 }, (_, i) => i).map((cm) => (
            <g key={cm}>
              <line x1={EDGE + 60} x2={EDGE + 60 + (cm % 10 === 0 ? 14 : cm % 5 === 0 ? 10 : 5)} y1={FLOOR - cm * S / 100} y2={FLOOR - cm * S / 100} stroke="#111827" strokeWidth="0.7" />
              {cm % 10 === 0 && <text x={EDGE + 92} y={FLOOR - cm * S / 100 + 4} fontSize="10">{cm}</text>}
            </g>
          ))}
          <text x={EDGE + 56} y={FLOOR - 0.9 * S - 6} fontSize="10">см</text>
        </g>
        {state === "down" && <text x={EDGE - 40} y={FLOOR - 10} fontSize="16" fontWeight="700" fill="#b45309">тук!</text>}
        {weigh && (
          <g>
            <rect x="120" y="200" width="200" height="56" rx="8" fill="#0f172a" />
            <text x="220" y="224" fontSize="15" fontFamily="'Courier New', monospace" fill="#86efac" textAnchor="middle">брусок {Math.round(m1 * 1000)} г</text>
            <text x="220" y="246" fontSize="15" fontFamily="'Courier New', monospace" fill="#86efac" textAnchor="middle">тягарець 100 г</text>
          </g>
        )}
        <text x="20" y="28" fontSize="13" fill="#475569">Дерев’яний брусок на дерев’яному столі; нитка через нерухомий блок</text>
      </svg>

      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <div className="flex flex-wrap gap-2">
          <ModelButton onClick={release} disabled={state === "moving"}>Відпустити брусок (секундомір стартує)</ModelButton>
          <ModelButton onClick={back} disabled={state === "moving"}>Повернути на старт</ModelButton>
          <ModelButton onClick={() => setWeigh(!weigh)} pressed={weigh}>Зважити</ModelButton>
        </div>
        <StopwatchPanel sw={sw} startLabel="Старт вручну" />
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>Брусок:</span>
          {MASSES.map((m, i) => (
            <ModelButton key={m} onClick={() => { setM1(m); back(); }} pressed={m1 === m}>№ {i + 1}</ModelButton>
          ))}
          <label className="ml-2 flex items-center gap-2">
            Висота тягарця:
            <input type="range" min={0.4} max={0.75} step={0.05} value={H} onChange={(e) => { setH(Number(e.target.value)); back(); }} className="w-40" disabled={state === "moving"} />
          </label>
        </div>
      </div>
    </div>
  );
}
