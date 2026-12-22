import { useEffect, useRef, useState } from "react";
import { ModelButton, StopwatchPanel, fmt, jitter, useStopwatch } from "./kit";

/*
 * Модель «Кулька на похилому жолобі» (10 клас, № 1).
 * Кулька скочується без поштовху: a = 5/7 · g · sin α (кочення), кожен запуск ±2 %.
 * Секундомір запускається разом із кулькою, зупиняє його учень, коли кулька
 * вдаряється об циліндр, — тому в результатах є похибка реакції.
 */

const G = 9.81;
const LEN = 1.2; // довжина жолоба, м
const PX = 400; // px на метр уздовж жолоба

export function AccelBench() {
  const [alpha, setAlpha] = useState(4); // градуси
  const [s, setS] = useState(0.8); // м
  const [run, setRun] = useState(0);
  const [pos, setPos] = useState(0); // пройдений шлях, м
  const [state, setState] = useState<"ready" | "rolling" | "hit">("ready");
  const sw = useStopwatch();
  const raf = useRef(0);

  const a = (5 / 7) * G * Math.sin((alpha * Math.PI) / 180) * (1 + jitter(run, 0.02));

  useEffect(() => {
    if (state !== "rolling") return;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      const x = (a * t * t) / 2;
      if (x >= s) {
        setPos(s);
        setState("hit");
        return;
      }
      setPos(x);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [state, a, s]);

  const release = () => {
    setRun((r) => r + 1);
    setPos(0);
    setState("rolling");
    sw.start();
  };
  const reset = () => {
    cancelAnimationFrame(raf.current);
    setPos(0);
    setState("ready");
    sw.reset();
  };

  // геометрія: нижній кінець жолоба праворуч
  const ang = (alpha * Math.PI) / 180;
  const x1 = 560, y1 = 290; // нижній кінець
  const x0 = x1 - LEN * PX * Math.cos(ang), y0 = y1 - LEN * PX * Math.sin(ang);
  const along = (d: number) => ({ x: x1 - d * PX * Math.cos(ang), y: y1 - d * PX * Math.sin(ang) });
  const cyl = 0.04; // циліндр за 4 см від кінця
  const mark = along(cyl + s);
  const ball = along(cyl + s - pos);
  const nx = Math.sin(ang), ny = -Math.cos(ang); // нормаль угору

  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 640 360" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={`Жолоб нахилено на ${alpha}°, від позначки до циліндра ${fmt(s)} м. ${state === "hit" ? "Кулька вдарилась об циліндр." : state === "rolling" ? "Кулька котиться." : "Кулька біля позначки."}`}>
        <rect width="640" height="360" rx="12" fill="#ffffff" stroke="#94a3b8" />
        <rect x="20" y="300" width="600" height="14" fill="#b08a5a" />
        {/* штатив */}
        <rect x={x0 - 30} y={y0 - 40} width="8" height={300 - y0 + 40} fill="#94a3b8" />
        <rect x={x0 - 30} y={y0 - 6} width="40" height="6" fill="#64748b" />
        {/* жолоб */}
        <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#64748b" strokeWidth="10" strokeLinecap="round" />
        <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
        {/* шкала вздовж жолоба: 0 — біля циліндра */}
        {Array.from({ length: 111 }, (_, i) => i).map((cm) => {
          const p = along(cyl + cm / 100);
          const L = cm % 10 === 0 ? 14 : cm % 5 === 0 ? 10 : 6;
          return (
            <g key={cm}>
              <line x1={p.x - nx * 6} y1={p.y - ny * 6} x2={p.x - nx * (6 + L)} y2={p.y - ny * (6 + L)} stroke="#111827" strokeWidth="0.8" />
              {cm % 10 === 0 && (
                <text x={p.x - nx * 30} y={p.y - ny * 30 + 4} fontSize="10" textAnchor="middle" fill="#334155">{cm}</text>
              )}
            </g>
          );
        })}
        <text x={x1 - 40} y={y1 + 44} fontSize="11" fill="#334155">см</text>
        {/* циліндр-упор */}
        {(() => {
          const p = along(cyl - 0.012);
          return <rect x={p.x - 7} y={p.y - 22} width="14" height="22" rx="3" fill={state === "hit" ? "#f59e0b" : "#475569"} stroke="#111827" />;
        })()}
        {/* позначка */}
        <line x1={mark.x + nx * 4} y1={mark.y + ny * 4} x2={mark.x + nx * 26} y2={mark.y + ny * 26} stroke="#dc2626" strokeWidth="2.5" />
        <text x={mark.x + nx * 30 - 14} y={mark.y + ny * 30} fontSize="11" fill="#dc2626">позначка</text>
        {/* кулька */}
        <circle cx={ball.x + nx * 11} cy={ball.y + ny * 11} r="9" fill="#2563eb" stroke="#111827" strokeWidth="1.5" />
        {state === "hit" && <text x={x1 - 100} y={y1 - 40} fontSize="18" fontWeight="700" fill="#b45309">тук!</text>}
        <text x="20" y="28" fontSize="14" fill="#475569">Кут нахилу жолоба: {alpha}°</text>
      </svg>

      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <div className="flex flex-wrap gap-2">
          <ModelButton onClick={release} disabled={state === "rolling"}>Відпустити кульку (секундомір стартує)</ModelButton>
          <ModelButton onClick={reset} disabled={state === "rolling"}>Повернути кульку до позначки</ModelButton>
        </div>
        <StopwatchPanel sw={sw} startLabel="Старт вручну" />
        <p className="text-sm text-muted-foreground">Коли кулька вдариться об циліндр, натисніть «Стоп».</p>
        <label className="flex flex-wrap items-center gap-2 text-sm">
          Позначка (відстань до циліндра):
          <input type="range" min={0.4} max={1.0} step={0.05} value={s} disabled={state === "rolling"}
            onChange={(e) => { setS(Number(e.target.value)); reset(); }} className="w-48" />
        </label>
        <label className="flex flex-wrap items-center gap-2 text-sm">
          Кут нахилу:
          <input type="range" min={2} max={8} step={1} value={alpha} disabled={state === "rolling"}
            onChange={(e) => { setAlpha(Number(e.target.value)); reset(); }} className="w-48" />
          <b>{alpha}°</b>
        </label>
      </div>
    </div>
  );
}
