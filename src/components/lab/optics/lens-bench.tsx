import { useId, useRef, useState, type PointerEvent as RPE } from "react";
import { useOopLevel } from "../oop-context";
import { blurAt, imageOf, traceRay, type Lens } from "./optics";

/*
 * Віртуальна оптична лава (9 клас № 8, 9; 11 клас № 6): предмет (свічка), одна або дві лінзи, екран.
 * Елементи пересуваються перетягуванням (крок 0,5 см) або повзунками. Положення зчитують за шкалою лави.
 * Справа вгорі — вигляд екрана: чітке чи розмите зображення полум’я.
 * mode="converging" — одна збиральна лінза (невідома, на вибір № 1–3);
 * mode="diverging"  — збиральна лінза + розсіювальна (щільно до неї або окремо), або лише розсіювальна;
 * mode="system"     — дві лінзи на довільній відстані (оптична сила системи).
 */

export type LensMode = "converging" | "diverging" | "system";

const PX = 9; // пікселів на 1 см уздовж лави
const VY = 18; // пікселів на 1 см по вертикалі (збільшено)
const X0 = 50, AXIS = 230, W = 1000, H = 470;
const H0 = 2.5; // висота полум’я, см
const sx = (x: number) => X0 + x * PX;
const sy = (y: number) => AXIS - y * VY;

const CONV = [
  { id: 1, D: 100 / 15 },
  { id: 2, D: 8 },
  { id: 3, D: 5 },
];
const DIV = [
  { id: 1, D: -4 },
  { id: 2, D: -5 },
];

export function LensBench({ mode = "converging" }: { mode?: LensMode }) {
  const oop = useOopLevel() > 0;
  const uid = useId().replace(/:/g, "");
  const [obj, setObj] = useState(5);
  const [x1, setX1] = useState(35);
  const [x2, setX2] = useState(55);
  const [scr, setScr] = useState(70);
  const [conv, setConv] = useState(1);
  const [div, setDiv] = useState(1);
  const [divOn, setDivOn] = useState<"none" | "tight" | "alone">(mode === "diverging" ? "none" : "none");
  const [rays, setRays] = useState(true);
  const [L2D, setL2D] = useState(10);

  // склад системи
  const lenses: Lens[] = [];
  const DA = mode === "diverging" ? 10 : CONV.find((c) => c.id === conv)!.D; // у роботі з розсіювальною — відома збиральна +10 дптр
  const DB = DIV.find((d) => d.id === div)!.D;
  if (mode === "diverging") {
    if (divOn !== "alone") lenses.push({ x: x1, D: DA, r: 4 });
    if (divOn === "tight") lenses.push({ x: x1 + 0.6, D: DB, r: 4 });
    if (divOn === "alone") lenses.push({ x: x1, D: DB, r: 4 });
  } else if (mode === "system") {
    lenses.push({ x: x1, D: DA, r: 4 }, { x: x2, D: L2D, r: 4 });
  } else lenses.push({ x: x1, D: DA, r: 4 });

  const img = imageOf(obj, H0, lenses);
  const bl = blurAt(obj, H0, lenses, scr);
  const sharp = bl.spread < 0.06;
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<null | ((x: number) => void)>(null);
  const toCm = (e: RPE<SVGElement>) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return Math.round(((p.x - X0) / PX) * 2) / 2;
  };
  const lastLensX = Math.max(...lenses.map((l) => l.x));
  const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  const startDrag = (set: (x: number) => void, lo: () => number, hi: () => number) => (e: RPE<SVGGElement>) => {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    drag.current = (x) => set(clamp(x, lo(), hi()));
    drag.current(toCm(e));
  };

  // промені з вершини полум’я
  const first = [...lenses].sort((a, b) => a.x - b.x)[0]!;
  const xEnd = scr > lastLensX ? scr : 100;
  const starts: number[] = [0, -H0 / (first.x - obj)]; // паралельно осі; через центр першої лінзи
  if (first.D > 0 && first.x - obj > 100 / first.D + 0.5) starts.push((-H0) / (100 / first.D)); // через передній фокус
  const traced = starts.map((u) => traceRay(obj, H0, u, lenses, xEnd));

  const labelPos = (x: number) => (oop ? `${x.toFixed(1).replace(".", ",")} см` : "");
  const rider = (x: number, color: string, onDown: (e: RPE<SVGGElement>) => void, title: string, children: React.ReactNode) => (
    <g style={{ cursor: "ew-resize", touchAction: "none" }} onPointerDown={onDown} onPointerMove={(e) => drag.current?.(toCm(e))} onPointerUp={() => (drag.current = null)} aria-label={title}>
      <rect x={sx(x) - 22} y={60} width="44" height="330" fill="transparent" />
      {children}
      <rect x={sx(x) - 14} y={AXIS + 140} width="28" height="22" rx="3" fill="#475569" />
      <path d={`M${sx(x) - 6},${AXIS + 162} L${sx(x)},${AXIS + 172} L${sx(x) + 6},${AXIS + 162} z`} fill={color} />
      <text x={sx(x)} y={AXIS + 136} fontSize="11" textAnchor="middle" fill="#374151">{labelPos(x)}</text>
    </g>
  );
  const lensShape = (L: Lens, key: string, name: string) => {
    const conv = L.D > 0;
    const h = L.r * VY, cx = sx(L.x), t = 7;
    const d = conv
      ? `M${cx},${AXIS - h} Q${cx + t * 2},${AXIS} ${cx},${AXIS + h} Q${cx - t * 2},${AXIS} ${cx},${AXIS - h} z`
      : `M${cx - t},${AXIS - h} L${cx + t},${AXIS - h} Q${cx + 1},${AXIS} ${cx + t},${AXIS + h} L${cx - t},${AXIS + h} Q${cx - 1},${AXIS} ${cx - t},${AXIS - h} z`;
    return (
      <g key={key}>
        <path d={d} fill="#bae6fd" fillOpacity=".55" stroke="#0369a1" strokeWidth="1.5" />
        <rect x={cx - 3} y={AXIS + h} width="6" height={140 - h} fill="#64748b" />
        <text x={cx} y={AXIS - h - 8} fontSize="12" fontWeight="700" textAnchor="middle" fill="#bae6fd">{name}</text>
      </g>
    );
  };

  // вигляд екрана (вставка): полум’я перевернуте/пряме, розмите
  const blurPx = Math.min(18, bl.spread * 9);
  const imgH = bl.n ? bl.y : 0;
  const lit = bl.n > 0 && scr > lastLensX;

  const L1name = mode === "diverging" ? (divOn === "alone" ? `Розсіювальна № ${div}` : "Збиральна (+10 дптр)") : mode === "system" ? "Лінза 1 (+10 дптр)" : `Лінза № ${conv}`;
  return (
    <div className="w-full max-w-3xl">
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="h-auto w-full touch-none select-none" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={`Оптична лава: свічка на ${obj} см, лінза на ${x1} см, екран на ${scr} см. ${sharp && lit ? "На екрані чітке зображення." : "Зображення на екрані розмите або відсутнє."}`}>
        <defs>
          <filter id={`bl${uid}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={blurPx} /></filter>
          <linearGradient id={`rl${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3f4f6" /><stop offset=".5" stopColor="#9ca3af" /><stop offset="1" stopColor="#6b7280" /></linearGradient>
          <radialGradient id={`fl${uid}`} cx=".5" cy=".7" r=".6"><stop offset="0" stopColor="#fff7c2" /><stop offset=".5" stopColor="#fbbf24" /><stop offset="1" stopColor="#ea580c" /></radialGradient>
        </defs>
        <rect width={W} height={H} rx="14" fill="#1e293b" />
        <line x1={20} x2={W - 20} y1={AXIS} y2={AXIS} stroke="#64748b" strokeDasharray="6 5" />
        {/* лава зі шкалою */}
        <rect x={X0 - 20} y={AXIS + 172} width={100 * PX + 40} height="34" rx="4" fill={`url(#rl${uid})`} />
        {Array.from({ length: 201 }, (_, i) => i / 2).map((c) => (
          <line key={c} x1={sx(c)} x2={sx(c)} y1={AXIS + 172} y2={AXIS + 172 + (c % 10 === 0 ? 14 : c % 5 === 0 ? 10 : Number.isInteger(c) ? 6 : 3)} stroke="#111" strokeWidth={c % 10 === 0 ? 1.4 : 0.7} />
        ))}
        {Array.from({ length: 11 }, (_, i) => <text key={i} x={sx(i * 10)} y={AXIS + 200} fontSize="11" textAnchor="middle" fill="#111">{i * 10}</text>)}
        <text x={W - 24} y={AXIS + 200} fontSize="11" textAnchor="end" fill="#111">см</text>

        {/* фокуси */}
        {lenses.map((L, i) => {
          const F = 100 / L.D;
          return [-1, 1].map((sgn) => {
            const fx = L.x + sgn * F;
            return fx > 0 && fx < 100 ? <g key={`${i}${sgn}`}><circle cx={sx(fx)} cy={AXIS} r="3.5" fill="#f472b6" /><text x={sx(fx)} y={AXIS + 16} fontSize="11" textAnchor="middle" fill="#f9a8d4">F{lenses.length > 1 ? i + 1 : ""}</text></g> : null;
          });
        })}

        {/* промені */}
        {rays && traced.map((r, i) => (
          <g key={i}>
            <polyline points={r.pts.map((p) => `${sx(p.x)},${sy(p.y)}`).join(" ")} fill="none" stroke={["#fde047", "#86efac", "#fda4af"][i]} strokeWidth="1.6" opacity=".9" />
            {!r.blocked && img.virtual && isFinite(img.xi) && img.xi > obj - 200 && (
              <line x1={sx(lastLensX)} y1={sy(r.pts[r.pts.length - 2]!.y)} x2={sx(img.xi)} y2={sy(img.hi)} stroke={["#fde047", "#86efac", "#fda4af"][i]} strokeWidth="1" strokeDasharray="4 4" opacity=".7" />
            )}
          </g>
        ))}
        {rays && img.virtual && isFinite(img.xi) && img.xi > 0 && Math.abs(img.hi) < 9 && (
          <g opacity=".7">
            <line x1={sx(img.xi)} x2={sx(img.xi)} y1={AXIS} y2={sy(img.hi)} stroke="#e2e8f0" strokeDasharray="3 3" strokeWidth="2" />
            <text x={sx(img.xi)} y={sy(img.hi) - 6} fontSize="11" textAnchor="middle" fill="#e2e8f0">уявне зображення</text>
          </g>
        )}

        {/* свічка */}
        {rider(obj, "#f59e0b", startDrag(setObj, () => 0, () => Math.min(...lenses.map((l) => l.x)) - 2), "Свічка", (
          <g>
            <rect x={sx(obj) - 6} y={AXIS + 6} width="12" height="134" fill="#f8fafc" stroke="#cbd5e1" />
            <path d={`M${sx(obj)},${sy(H0)} q-9,${H0 * VY * 0.55} 0,${H0 * VY - 4} q9,${-H0 * VY * 0.45} 0,${-H0 * VY + 4} z`} fill={`url(#fl${uid})`} />
            <line x1={sx(obj)} x2={sx(obj)} y1={AXIS + 6} y2={AXIS - 2} stroke="#111" strokeWidth="1.5" />
          </g>
        ))}
        {/* лінзи */}
        {mode === "system" ? (
          <>
            {rider(x1, "#0369a1", startDrag(setX1, () => obj + 2, () => x2 - 1), "Лінза 1", lensShape(lenses[0]!, "l1", "Лінза 1"))}
            {rider(x2, "#0369a1", startDrag(setX2, () => x1 + 1, () => scr - 1), "Лінза 2", lensShape(lenses[1]!, "l2", "Лінза 2"))}
          </>
        ) : (
          rider(x1, "#0369a1", startDrag(setX1, () => obj + 2, () => scr - 2), "Лінза", (
            <g>
              {lensShape(lenses[0]!, "l1", L1name)}
              {lenses[1] && lensShape(lenses[1], "l2", "")}
              {lenses[1] && <text x={sx(x1) + 26} y={AXIS - 4 * VY - 24} fontSize="12" fontWeight="700" textAnchor="start" fill="#fda4af">+ розсіювальна № {div}</text>}
            </g>
          ))
        )}
        {/* екран */}
        {rider(scr, "#e2e8f0", startDrag(setScr, () => lastLensX + 1, () => 100), "Екран", (
          <g>
            <rect x={sx(scr) - 4} y={AXIS - 120} width="8" height="260" fill="#f8fafc" stroke="#94a3b8" />
            {lit && <rect x={sx(scr) - 4} y={sy(imgH) - 10} width="8" height="20" fill="#fbbf24" opacity={sharp ? 0.9 : 0.35} filter={`url(#bl${uid})`} />}
          </g>
        ))}

        {/* вигляд екрана */}
        <g>
          <rect x={W - 210} y={14} width="190" height="150" rx="8" fill="#f8fafc" stroke="#94a3b8" />
          <text x={W - 115} y={30} fontSize="11" textAnchor="middle" fill="#475569">Вигляд екрана</text>
          <g transform={`translate(${W - 115} 98)`}>
            {lit ? (
              <g filter={`url(#bl${uid})`}>
                <path d={`M0,${-imgH * 14} q-9,${imgH * 14 * 0.55} 0,${imgH * 14 - Math.sign(imgH) * 4} q9,${-imgH * 14 * 0.45} 0,${-imgH * 14 + Math.sign(imgH) * 4} z`} fill={`url(#fl${uid})`} opacity={sharp ? 1 : 0.7} />
                {!sharp && <circle r={20 + blurPx * 2} fill="#fde68a" opacity=".25" />}
              </g>
            ) : (
              <text y="4" fontSize="12" textAnchor="middle" fill="#94a3b8">зображення немає</text>
            )}
          </g>
          {lit && <text x={W - 115} y={156} fontSize="11" textAnchor="middle" fill={sharp ? "#15803d" : "#b45309"}>{sharp ? "чітке зображення" : "розмите — пересуньте екран"}</text>}
        </g>
        <text x={24} y={30} fontSize="12" fill="#cbd5e1">Вертикальний масштаб збільшено вдвічі. Перетягуйте свічку, лінзу й екран.</text>
      </svg>

      <div data-html2canvas-ignore className="mt-3 space-y-3 text-sm">
        {mode === "converging" && (
          <div className="flex flex-wrap items-center gap-2">
            <span>Лінза:</span>
            {CONV.map((c) => (
              <button key={c.id} type="button" className={btn} aria-pressed={conv === c.id} onClick={() => setConv(c.id)}>№ {c.id}</button>
            ))}
          </div>
        )}
        {mode === "diverging" && (
          <div className="flex flex-wrap items-center gap-2">
            <span>Розсіювальна лінза:</span>
            {DIV.map((d) => (
              <button key={d.id} type="button" className={btn} aria-pressed={div === d.id} onClick={() => setDiv(d.id)}>№ {d.id}</button>
            ))}
            <span className="ml-2">На лаві:</span>
            <button type="button" className={btn} aria-pressed={divOn === "none"} onClick={() => setDivOn("none")}>лише збиральна</button>
            <button type="button" className={btn} aria-pressed={divOn === "tight"} onClick={() => setDivOn("tight")}>збиральна + розсіювальна щільно</button>
            <button type="button" className={btn} aria-pressed={divOn === "alone"} onClick={() => setDivOn("alone")}>лише розсіювальна</button>
          </div>
        )}
        {mode === "system" && (
          <div className="flex flex-wrap items-center gap-2">
            <span>Оптична сила лінзи 2:</span>
            {[5, 10, -5].map((v) => (
              <button key={v} type="button" className={btn} aria-pressed={L2D === v} onClick={() => setL2D(v)}>{v > 0 ? "+" : ""}{v} дптр</button>
            ))}
          </div>
        )}
        <div className="grid gap-1 sm:grid-cols-2">
          <Range label="Свічка" v={obj} set={(v) => setObj(clamp(v, 0, Math.min(...lenses.map((l) => l.x)) - 2))} />
          <Range label={mode === "system" ? "Лінза 1" : "Лінза"} v={x1} set={(v) => setX1(clamp(v, obj + 2, (mode === "system" ? x2 : scr) - 1))} />
          {mode === "system" && <Range label="Лінза 2" v={x2} set={(v) => setX2(clamp(v, x1 + 1, scr - 1))} />}
          <Range label="Екран" v={scr} set={(v) => setScr(clamp(v, lastLensX + 1, 100))} />
        </div>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={rays} onChange={(e) => setRays(e.target.checked)} /> показувати хід променів</label>
        <p className="text-xs text-muted-foreground">
          Положення свічки, лінз і екрана зчитуйте за шкалою лави (покажчики під тримачами). Відстань d — від свічки до лінзи, f — від лінзи до екрана з чітким зображенням.
          {mode === "diverging" ? " Розсіювальна лінза сама дійсного зображення не дає — тому її ставлять щільно до збиральної і вимірюють оптичну силу системи." : ""}
        </p>
      </div>
    </div>
  );
}

const btn = "rounded-lg border-2 border-slate-500 px-2.5 py-1 font-medium aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white";

function Range({ label, v, set }: { label: string; v: number; set: (v: number) => void }) {
  return (
    <label className="flex items-center gap-2">
      <span className="w-20">{label}</span>
      <input type="range" min={0} max={100} step={0.5} value={v} onChange={(e) => set(Number(e.target.value))} className="w-full" />
    </label>
  );
}
