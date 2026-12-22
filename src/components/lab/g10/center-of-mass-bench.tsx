import { useMemo, useState } from "react";
import { ModelButton } from "./kit";

/*
 * Модель «Центр мас плоскої фігури» (10 клас, № 4).
 * Картонна нерівнобічна трапеція з трьома отворами. Підвішена за отвір, фігура
 * повертається так, що центр мас опиняється під точкою підвісу; учень проводить
 * лінію вздовж виска. У вигляді «Фігура на столі» — сітка в сантиметрах, проведені
 * лінії та (за бажанням) геометричні побудови.
 */

type P = { x: number; y: number };
// трапеція в см (y — вгору): A, D — велика основа, B, C — мала
const A: P = { x: 0, y: 0 };
const D: P = { x: 14, y: 0 };
const C: P = { x: 10, y: 8 };
const B: P = { x: 3, y: 8 };
const E: P = { x: A.x + (C.x - B.x), y: 0 }; // паралелограм ABCE + трикутник ECD
const SHAPE = [A, D, C, B];
// отвори в кутах (трохи всередині)
const HOLES: P[] = [
  { x: 0.9, y: 0.5 },
  { x: 13.0, y: 0.5 },
  { x: 3.4, y: 7.3 },
];

const centroidPoly = (pts: P[]) => {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    const k = p.x * q.y - q.x * p.y;
    a += k; cx += (p.x + q.x) * k; cy += (p.y + q.y) * k;
  }
  a /= 2;
  return { x: cx / (6 * a), y: cy / (6 * a) };
};
const tri = (p: P, q: P, r: P) => ({ x: (p.x + q.x + r.x) / 3, y: (p.y + q.y + r.y) / 3 });
const mid = (p: P, q: P) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });

const G = centroidPoly(SHAPE);
const O1 = mid(A, C); // центр паралелограма ABCE — перетин діагоналей AC і BE
const O2 = tri(E, C, D);
const O3 = tri(A, B, C);
const O4 = tri(A, C, D);

export function CenterOfMassBench() {
  const [view, setView] = useState<"hang" | "table">("hang");
  const [hole, setHole] = useState(0);
  const [lines, setLines] = useState<number[]>([]);
  const [build1, setBuild1] = useState(false);
  const [build2, setBuild2] = useState(false);

  // кут повороту фігури: вектор (отвір → центр мас) має дивитися вниз
  const h = HOLES[hole];
  const ang = useMemo(() => {
    const vx = G.x - h.x, vy = G.y - h.y; // у системі фігури (y вгору)
    // потрібно, щоб після повороту вектор був (0, -1)
    return (Math.atan2(-1, 0) - Math.atan2(vy, vx)) * (180 / Math.PI);
  }, [h.x, h.y]);

  const S = 22; // px на см (вигляд «підвішування»)
  const PIVOT = { x: 300, y: 70 };
  // перетворення точки фігури (см) у SVG: поворот навколо отвору, y вниз
  const toHang = (p: P) => {
    const r = (ang * Math.PI) / 180;
    const dx = p.x - h.x, dy = p.y - h.y;
    const x = dx * Math.cos(r) - dy * Math.sin(r);
    const y = dx * Math.sin(r) + dy * Math.cos(r);
    return { x: PIVOT.x + x * S, y: PIVOT.y - y * S };
  };
  // лінія виска в системі фігури: через отвір і центр мас, продовжена за межі
  const lineThrough = (i: number) => {
    const p = HOLES[i];
    const dx = G.x - p.x, dy = G.y - p.y, L = Math.hypot(dx, dy);
    return { a: { x: p.x - (dx / L) * 2, y: p.y - (dy / L) * 2 }, b: { x: p.x + (dx / L) * 22, y: p.y + (dy / L) * 22 } };
  };

  // вигляд «на столі»
  const T = 32, OX = 70, OY = 330;
  const toTable = (p: P) => ({ x: OX + p.x * T, y: OY - p.y * T });
  const poly = (f: (p: P) => P, pts: P[]) => pts.map((p) => { const q = f(p); return `${q.x},${q.y}`; }).join(" ");
  const seg = (f: (p: P) => P, p: P, q: P, props: Record<string, unknown>) => {
    const a = f(p), b = f(q);
    return <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} {...props} />;
  };
  const dot = (f: (p: P) => P, p: P, label: string, color = "#111827") => {
    const a = f(p);
    return (
      <g key={label}>
        <circle cx={a.x} cy={a.y} r="3.5" fill={color} />
        <text x={a.x + 6} y={a.y - 6} fontSize="14" fontStyle="italic" fill={color}>{label}</text>
      </g>
    );
  };

  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 600 400" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={view === "hang" ? `Фігура підвішена за отвір ${hole + 1}. Проведено ліній: ${lines.length}.` : `Фігура на столі з сіткою в сантиметрах. Проведено ліній: ${lines.length}.`}>
        <rect width="600" height="400" rx="12" fill="#ffffff" stroke="#94a3b8" />
        <defs>
          <clipPath id="com-shape-clip"><polygon points={poly(view === "hang" ? toHang : toTable, SHAPE)} /></clipPath>
        </defs>
        {view === "hang" ? (
          <g>
            {/* штатив і цвях */}
            <rect x="80" y="40" width="10" height="340" fill="#94a3b8" />
            <rect x="80" y="64" width={PIVOT.x - 70} height="8" fill="#94a3b8" />
            <rect x="40" y="376" width="110" height="12" rx="3" fill="#64748b" />
            <g style={{ transition: "all 0.8s" }}>
              <polygon points={poly(toHang, SHAPE)} fill="#d6b98a" stroke="#7c5a2a" strokeWidth="2" />
              <g clipPath="url(#com-shape-clip)">
                {lines.map((i) => {
                  const l = lineThrough(i);
                  return <g key={i}>{seg(toHang, l.a, l.b, { stroke: "#1d4ed8", strokeWidth: 2 })}</g>;
                })}
              </g>
              {HOLES.map((p, i) => {
                const q = toHang(p);
                return (
                  <g key={i}>
                    <circle cx={q.x} cy={q.y} r="5" fill="#ffffff" stroke="#7c5a2a" />
                    <text x={q.x + 8} y={q.y + 4} fontSize="12" fill="#7c5a2a">{i + 1}</text>
                  </g>
                );
              })}
            </g>
            <circle cx={PIVOT.x} cy={PIVOT.y} r="3" fill="#111827" />
            {/* висок */}
            <line x1={PIVOT.x} y1={PIVOT.y} x2={PIVOT.x} y2={360} stroke="#111827" strokeWidth="1.2" />
            <polygon points={`${PIVOT.x - 8},360 ${PIVOT.x + 8},360 ${PIVOT.x + 5},372 ${PIVOT.x - 5},372`} fill="#64748b" />
            <text x="20" y="26" fontSize="14" fill="#475569">Фігура висить на цвяху за отвір {hole + 1}; висок — уздовж нитки</text>
          </g>
        ) : (
          <g>
            {Array.from({ length: 17 }, (_, i) => (
              <line key={`v${i}`} x1={OX + i * T * 1 - T} x2={OX + i * T - T} y1={OY - 10 * T} y2={OY + T} stroke="#e2e8f0" />
            ))}
            {Array.from({ length: 12 }, (_, i) => (
              <line key={`h${i}`} x1={OX - T} x2={OX + 15 * T} y1={OY + T - i * T} y2={OY + T - i * T} stroke="#e2e8f0" />
            ))}
            {Array.from({ length: 15 }, (_, i) => (
              <text key={`tx${i}`} x={OX + i * T} y={OY + 20} fontSize="10" textAnchor="middle" fill="#64748b">{i}</text>
            ))}
            {Array.from({ length: 10 }, (_, i) => (
              <text key={`ty${i}`} x={OX - 10} y={OY - i * T + 4} fontSize="10" textAnchor="end" fill="#64748b">{i}</text>
            ))}
            <text x={OX + 15 * T - 10} y={OY + 20} fontSize="11" fill="#64748b">x, см</text>
            <text x={OX - 40} y={OY - 9.6 * T} fontSize="11" fill="#64748b">y, см</text>
            <polygon points={poly(toTable, SHAPE)} fill="#d6b98a" fillOpacity="0.8" stroke="#7c5a2a" strokeWidth="2" />
            <g clipPath="url(#com-shape-clip)">
              {lines.map((i) => {
                const l = lineThrough(i);
                return <g key={i}>{seg(toTable, l.a, l.b, { stroke: "#1d4ed8", strokeWidth: 2 })}</g>;
              })}
            </g>
            {build1 && (
              <g>
                {seg(toTable, A, C, { stroke: "#0891b2", strokeWidth: 1.2 })}
                {seg(toTable, B, E, { stroke: "#0891b2", strokeWidth: 1.2 })}
                {seg(toTable, E, C, { stroke: "#0891b2", strokeWidth: 1.2, strokeDasharray: "5 4" })}
                {seg(toTable, E, mid(C, D), { stroke: "#0891b2", strokeWidth: 1.2 })}
                {seg(toTable, D, mid(E, C), { stroke: "#0891b2", strokeWidth: 1.2 })}
                {seg(toTable, O1, O2, { stroke: "#dc2626", strokeWidth: 1.6 })}
                {dot(toTable, O1, "O₁", "#0e7490")}
                {dot(toTable, O2, "O₂", "#0e7490")}
              </g>
            )}
            {build2 && (
              <g>
                {seg(toTable, A, C, { stroke: "#7c3aed", strokeWidth: 1.2, strokeDasharray: "5 4" })}
                {seg(toTable, A, mid(B, C), { stroke: "#7c3aed", strokeWidth: 1.2 })}
                {seg(toTable, C, mid(A, B), { stroke: "#7c3aed", strokeWidth: 1.2 })}
                {seg(toTable, A, mid(C, D), { stroke: "#7c3aed", strokeWidth: 1.2 })}
                {seg(toTable, D, mid(A, C), { stroke: "#7c3aed", strokeWidth: 1.2 })}
                {seg(toTable, O3, O4, { stroke: "#dc2626", strokeWidth: 1.6 })}
                {dot(toTable, O3, "O₃", "#6d28d9")}
                {dot(toTable, O4, "O₄", "#6d28d9")}
              </g>
            )}
            {HOLES.map((p, i) => {
              const q = toTable(p);
              return <circle key={i} cx={q.x} cy={q.y} r="4" fill="#ffffff" stroke="#7c5a2a" />;
            })}
            <text x="20" y="26" fontSize="14" fill="#475569">Фігура на столі (сітка 1 см)</text>
          </g>
        )}
      </svg>

      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <div className="flex flex-wrap gap-2">
          <ModelButton onClick={() => setView("hang")} pressed={view === "hang"}>Підвішування</ModelButton>
          <ModelButton onClick={() => setView("table")} pressed={view === "table"}>Фігура на столі</ModelButton>
        </div>
        {view === "hang" ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm">Підвісити за отвір:</span>
            {[0, 1, 2].map((i) => (
              <ModelButton key={i} onClick={() => setHole(i)} pressed={hole === i}>{i + 1}</ModelButton>
            ))}
            <ModelButton onClick={() => setLines((l) => (l.includes(hole) ? l : [...l, hole]))} disabled={lines.includes(hole)}>
              Провести лінію вздовж виска
            </ModelButton>
            <ModelButton onClick={() => setLines([])} disabled={!lines.length}>Стерти лінії</ModelButton>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <ModelButton onClick={() => setBuild1(!build1)} pressed={build1}>Побудова: паралелограм і трикутник</ModelButton>
            <ModelButton onClick={() => setBuild2(!build2)} pressed={build2}>Побудова: два трикутники</ModelButton>
          </div>
        )}
      </div>
    </div>
  );
}
