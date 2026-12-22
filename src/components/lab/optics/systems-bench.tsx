import { useId, useState } from "react";
import { useOopLevel } from "../oop-context";
import { imageOf, traceRay, type Lens } from "./optics";

/*
 * Хід променів в оптичних системах (НУШ 12 клас, № 6): телескоп Кеплера і мікроскоп.
 * Учень змінює фокусні відстані об’єктива й окуляра, відстань між лінзами, кут (телескоп)
 * або положення предмета (мікроскоп) і бачить хід променів, проміжне та кінцеве зображення.
 */

const fmt = (x: number, d = 1) => x.toFixed(d).replace(".", ",");

export function OpticalSystemsBench({ initial = "telescope" }: { initial?: "telescope" | "microscope" }) {
  const [kind, setKind] = useState(initial);
  return (
    <div className="w-full max-w-3xl space-y-2">
      <div data-html2canvas-ignore className="flex flex-wrap items-center gap-2 text-sm">
        <span>Оптична система:</span>
        <button type="button" className={btn} aria-pressed={kind === "telescope"} onClick={() => setKind("telescope")}>телескоп (зорова труба Кеплера)</button>
        <button type="button" className={btn} aria-pressed={kind === "microscope"} onClick={() => setKind("microscope")}>мікроскоп</button>
      </div>
      {kind === "telescope" ? <Telescope /> : <Microscope />}
    </div>
  );
}

const btn = "rounded-lg border-2 border-slate-500 px-2.5 py-1 font-medium aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white";
const W = 1000, H = 440;
const COLORS = ["#fde047", "#86efac", "#fda4af", "#93c5fd", "#fdba74"];

function LensG({ x, y0, h, conv, label, sub }: { x: number; y0: number; h: number; conv: boolean; label: string; sub: string }) {
  const t = 8;
  const d = conv
    ? `M${x},${y0 - h} Q${x + t * 2},${y0} ${x},${y0 + h} Q${x - t * 2},${y0} ${x},${y0 - h} z`
    : `M${x - t},${y0 - h} L${x + t},${y0 - h} Q${x + 1},${y0} ${x + t},${y0 + h} L${x - t},${y0 + h} Q${x - 1},${y0} ${x - t},${y0 - h} z`;
  return (
    <g>
      <path d={d} fill="#bae6fd" fillOpacity=".55" stroke="#0369a1" strokeWidth="1.5" />
      <text x={x} y={y0 - h - 22} fontSize="13" fontWeight="700" textAnchor="middle" fill="#e0f2fe">{label}</text>
      <text x={x} y={y0 - h - 8} fontSize="11" textAnchor="middle" fill="#bae6fd">{sub}</text>
    </g>
  );
}

function Arrow({ x, y0, y1, color, dashed, label }: { x: number; y0: number; y1: number; color: string; dashed?: boolean; label?: string }) {
  const dir = y1 < y0 ? -1 : 1;
  return (
    <g>
      <line x1={x} x2={x} y1={y0} y2={y1} stroke={color} strokeWidth="3" strokeDasharray={dashed ? "5 4" : undefined} />
      <path d={`M${x - 6},${y1 - dir * 10} L${x},${y1} L${x + 6},${y1 - dir * 10}`} fill="none" stroke={color} strokeWidth="3" />
      {label && <text x={x + 8} y={y1 + (dir < 0 ? 4 : 12)} fontSize="12" fontWeight="700" fill={color}>{label}</text>}
    </g>
  );
}

function Telescope() {
  const oop = useOopLevel() > 0;
  const [F1, setF1] = useState(50);
  const [F2, setF2] = useState(10);
  const [dL, setDL] = useState(0); // розфокусування: L = F1 + F2 + dL
  const [alpha, setAlpha] = useState(2); // кут між напрямком на зірку і віссю, градусів
  const L = F1 + F2 + dL;
  const PX = Math.min(12, 840 / (L + 10)); // см → px
  const VY = 26; // px/см по вертикалі (збільшено)
  const xo = 80, y0 = 230;
  const X = (x: number) => xo + x * PX, Y = (y: number) => y0 - y * VY;
  const lenses: Lens[] = [{ x: 0, D: 100 / F1, r: 3 }, { x: L, D: 100 / F2, r: 2.2 }];
  const u = -Math.tan((alpha * Math.PI) / 180); // промені йдуть згори вниз
  const xEnd = L + 12;
  const rays = [-2, -1, 0, 1, 2].map((k) => {
    const yAtObj = k * 1.1;
    const x0 = -8;
    return traceRay(x0, yAtObj - u * 8, u, lenses, xEnd);
  });
  const uOut = rays[2]!.u;
  const beta = (Math.atan(-uOut) * 180) / Math.PI;
  const yImg = -F1 * Math.tan((alpha * Math.PI) / 180); // проміжне зображення у фокальній площині об’єктива
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={`Телескоп: об’єктив F₁ = ${F1} см, окуляр F₂ = ${F2} см, відстань між лінзами ${fmt(L)} см, кут на вході ${fmt(alpha)}°, на виході ${fmt(beta)}°`}>
        <rect width={W} height={H} rx="14" fill="#0f172a" />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 97) % 70 + 10} cy={(i * 53) % 400 + 20} r={i % 5 === 0 ? 1.6 : 0.8} fill="#fff" opacity=".6" />)}
        <line x1={20} x2={W - 20} y1={y0} y2={y0} stroke="#475569" strokeDasharray="6 5" />
        {/* шкала уздовж осі */}
        {Array.from({ length: Math.floor(L + 12) + 1 }, (_, i) => i).map((c) => (
          <line key={c} x1={X(c)} x2={X(c)} y1={H - 40} y2={H - 40 + (c % 10 === 0 ? 12 : c % 5 === 0 ? 8 : 4)} stroke="#94a3b8" strokeWidth={c % 10 === 0 ? 1.3 : 0.6} />
        ))}
        {Array.from({ length: Math.floor((L + 12) / 10) + 1 }, (_, i) => <text key={i} x={X(i * 10)} y={H - 14} fontSize="11" textAnchor="middle" fill="#cbd5e1">{i * 10}</text>)}
        <text x={W - 24} y={H - 14} fontSize="11" textAnchor="end" fill="#cbd5e1">см</text>
        {/* фокальна площина */}
        <line x1={X(F1)} x2={X(F1)} y1={y0 - 110} y2={y0 + 110} stroke="#f472b6" strokeDasharray="3 4" opacity=".6" />
        <text x={X(F1)} y={y0 + 126} fontSize="11" textAnchor="middle" fill="#f9a8d4">F₁ = F₂′</text>
        {rays.map((r, i) => (
          <polyline key={i} points={r.pts.map((p) => `${X(p.x)},${Y(p.y)}`).join(" ")} fill="none" stroke={COLORS[i]} strokeWidth="1.5" opacity={r.blocked ? 0.35 : 0.95} />
        ))}
        <Arrow x={X(F1)} y0={y0} y1={Y(yImg)} color="#f9fafb" label="проміжне зображення" />
        <LensG x={X(0)} y0={y0} h={3 * VY} conv label="Об’єктив" sub={`F₁ = ${F1} см`} />
        <LensG x={X(L)} y0={y0} h={2.2 * VY} conv label="Окуляр" sub={`F₂ = ${F2} см`} />
        {/* кути */}
        <text x={X(-6)} y={y0 - 120} fontSize="13" fill="#fde047">α = {fmt(alpha)}°</text>
        <text x={X(L) + 30} y={y0 - 80} fontSize="13" fill="#fde047">{Math.abs(dL) < 0.05 || oop ? `β = ${fmt(Math.abs(beta))}°` : "β — виміряйте транспортиром"}</text>
        {/* транспортир на виході */}
        <g transform={`translate(${X(L)} ${y0})`} opacity=".85">
          <path d="M60,0 A60,60 0 0 0 0,-60" fill="none" stroke="#94a3b8" />
          {Array.from({ length: 31 }, (_, i) => i).map((g) => {
            const a = (g * Math.PI) / 180;
            return <line key={g} x1={60 * Math.cos(a)} y1={-60 * Math.sin(a)} x2={(g % 5 === 0 ? 50 : 55) * Math.cos(a)} y2={-(g % 5 === 0 ? 50 : 55) * Math.sin(a)} stroke="#94a3b8" strokeWidth={g % 5 === 0 ? 1.2 : 0.6} />;
          })}
        </g>
        <text x={24} y={28} fontSize="12" fill="#cbd5e1">Промені від далекої зірки паралельні. Вертикальний масштаб збільшено (кути — справжні).</text>
      </svg>
      <div data-html2canvas-ignore className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <Pick label="Об’єктив F₁" v={F1} set={setF1} opts={[40, 50, 60]} unit="см" />
        <Pick label="Окуляр F₂" v={F2} set={setF2} opts={[5, 8, 10]} unit="см" />
        <label className="flex items-center gap-2">Кут α <input type="range" min={0.5} max={4} step={0.5} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} className="w-full" /> {fmt(alpha)}°</label>
        <label className="flex items-center gap-2">Окуляр ±, см <input type="range" min={-3} max={3} step={0.5} value={dL} onChange={(e) => setDL(Number(e.target.value))} className="w-full" /> {dL > 0 ? "+" : ""}{fmt(dL)}</label>
        <p className="text-xs text-muted-foreground sm:col-span-2">
          Коли відстань між лінзами дорівнює F₁ + F₂, з окуляра виходять паралельні промені — око бачить зірку різко, під кутом β. Кутове збільшення Γ = β : α ≈ F₁ : F₂.
          Зсуньте окуляр — промені на виході перестануть бути паралельними (зображення «розфокусується»).
        </p>
      </div>
    </div>
  );
}

function Microscope() {
  const uid = useId().replace(/:/g, "");
  const [F1, setF1] = useState(1.5);
  const [F2, setF2] = useState(3);
  const [Lt, setLt] = useState(15); // відстань між об’єктивом і окуляром
  const [a, setA] = useState(1.7); // відстань від предмета до об’єктива
  const h = 0.1; // висота предмета, см (1 мм)
  const PX = 46, VY = 60; // px/см
  const xo = 70 + a * PX, y0 = 230; // об’єктив
  const X = (x: number) => xo + x * PX, Y = (y: number) => y0 - y * VY;
  const L1: Lens = { x: 0, D: 100 / F1, r: 0.8 }, L2: Lens = { x: Lt, D: 100 / F2, r: 1.6 };
  const im1 = imageOf(-a, h, [L1]); // проміжне зображення
  const im2 = imageOf(-a, h, [L1, L2]);
  const xEnd = Lt + 3;
  // промені: від вершини предмета через об’єктив, далі — через окуляр
  const slopes = [0, -h / a, ...(a - F1 > 0.02 ? [-h / (a - F1)] : [])];
  const starts = slopes.map((u) => traceRay(-a, h, u, [L1, L2], xEnd));
  const visible = (y: number) => Math.abs(y) < 3.3;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={`Мікроскоп: об’єктив F₁ = ${fmt(F1)} см, окуляр F₂ = ${F2} см, відстань між лінзами ${Lt} см, предмет на ${fmt(a, 2)} см від об’єктива`}>
        <defs>
          <pattern id={`mm${uid}`} width={PX / 10} height={VY / 10} patternUnits="userSpaceOnUse"><path d={`M${PX / 10},0 V${VY / 10} H0`} fill="none" stroke="#334155" strokeWidth=".5" /></pattern>
          <pattern id={`cm${uid}`} width={PX} height={VY} patternUnits="userSpaceOnUse" x={xo % PX} y={y0 % VY}><rect width={PX} height={VY} fill={`url(#mm${uid})`} /><path d={`M${PX},0 V${VY} H0`} fill="none" stroke="#475569" strokeWidth="1" /></pattern>
        </defs>
        <rect width={W} height={H} rx="14" fill="#0f172a" />
        <rect x={10} y={40} width={W - 20} height={H - 80} fill={`url(#cm${uid})`} opacity=".9" />
        <line x1={20} x2={W - 20} y1={y0} y2={y0} stroke="#64748b" strokeDasharray="6 5" />
        {[[-F1, "F₁"], [F1, "F₁′"], [Lt - F2, "F₂"], [Lt + F2, "F₂′"]].map(([x, t]) => (
          <g key={t as string}><circle cx={X(x as number)} cy={y0} r="3.5" fill="#f472b6" /><text x={X(x as number)} y={y0 + 16} fontSize="11" textAnchor="middle" fill="#f9a8d4">{t}</text></g>
        ))}
        {starts.map((r, i) => (
          <polyline key={i} points={r.pts.map((p) => `${X(p.x)},${Y(p.y)}`).join(" ")} fill="none" stroke={COLORS[i]} strokeWidth="1.5" opacity={r.blocked ? 0.35 : 0.95} />
        ))}
        {/* продовження вихідних променів до уявного зображення */}
        {im2.virtual && isFinite(im2.xi) && starts.map((r, i) => !r.blocked && (
          <line key={i} x1={X(Lt)} y1={Y(r.pts[r.pts.length - 2]!.y)} x2={X(Math.max(im2.xi, -a - 1))} y2={Y(r.pts[r.pts.length - 2]!.y + r.u * (Math.max(im2.xi, -a - 1) - Lt))} stroke={COLORS[i]} strokeDasharray="4 4" opacity=".5" />
        ))}
        {/* побудова зображення в окулярі: від вершини A₁ — паралельно осі і через центр окуляра */}
        {isFinite(im1.xi) && im1.xi > 0 && im1.xi < Lt && (() => {
          const yA = im1.hi, xA = im1.xi;
          const uPar = -yA / F2; // після окуляра проходить через F₂′
          const uC = (0 - yA) / (Lt - xA); // через центр окуляра
          const xR = Lt + 3;
          const ext = Math.max(im2.xi, -a - 1);
          return (
            <g>
              <polyline points={`${X(xA)},${Y(yA)} ${X(Lt)},${Y(yA)} ${X(xR)},${Y(yA + uPar * (xR - Lt))}`} fill="none" stroke="#67e8f9" strokeWidth="1.4" />
              <line x1={X(xA)} y1={Y(yA)} x2={X(xR)} y2={Y(yA + uC * (xR - xA))} stroke="#a5b4fc" strokeWidth="1.4" />
              {im2.virtual && isFinite(im2.xi) && (
                <>
                  <line x1={X(Lt)} y1={Y(yA)} x2={X(ext)} y2={Y(yA + uPar * (ext - Lt))} stroke="#67e8f9" strokeDasharray="4 4" opacity=".7" />
                  <line x1={X(xA)} y1={Y(yA)} x2={X(ext)} y2={Y(yA + uC * (ext - xA))} stroke="#a5b4fc" strokeDasharray="4 4" opacity=".7" />
                </>
              )}
            </g>
          );
        })()}
        <Arrow x={X(-a)} y0={y0} y1={Y(h)} color="#f9fafb" label="AB" />
        {isFinite(im1.xi) && im1.xi > 0 && visible(im1.hi) && <Arrow x={X(im1.xi)} y0={y0} y1={Y(im1.hi)} color="#fbbf24" label="A₁B₁" />}
        {im2.virtual && isFinite(im2.xi) && visible(im2.hi) && im2.xi > -a - 1 && <Arrow x={X(im2.xi)} y0={y0} y1={Y(im2.hi)} color="#c4b5fd" dashed label="A₂B₂ (уявне)" />}
        <LensG x={X(0)} y0={y0} h={0.6 * VY} conv label="Об’єктив" sub={`F₁ = ${fmt(F1)} см`} />
        <LensG x={X(Lt)} y0={y0} h={1.6 * VY} conv label="Окуляр" sub={`F₂ = ${F2} см`} />
        <text x={24} y={28} fontSize="12" fill="#cbd5e1">Сітка: дрібні клітинки — 1 мм. Вертикальний масштаб збільшено. Предмет AB — 1 мм.</text>
        {!(isFinite(im1.xi) && im1.xi > 0) && <text x={W / 2} y={H - 50} fontSize="13" textAnchor="middle" fill="#fca5a5">Предмет ближче за фокус об’єктива — проміжного дійсного зображення немає</text>}
        {isFinite(im1.xi) && im1.xi > Lt && <text x={W / 2} y={H - 50} fontSize="13" textAnchor="middle" fill="#fca5a5">Проміжне зображення за окуляром — наблизьте предмет до фокуса об’єктива або збільште відстань між лінзами</text>}
      </svg>
      <div data-html2canvas-ignore className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <Pick label="Об’єктив F₁" v={F1} set={(v) => { setF1(v); setA(Math.max(a, v + 0.1)); }} opts={[1, 1.5, 2]} unit="см" />
        <Pick label="Окуляр F₂" v={F2} set={setF2} opts={[2.5, 3, 5]} unit="см" />
        <label className="flex items-center gap-2">Предмет — об’єктив <input type="range" min={0.8} max={3} step={0.05} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full" /> {fmt(a, 2)} см</label>
        <label className="flex items-center gap-2">Між лінзами <input type="range" min={10} max={18} step={0.5} value={Lt} onChange={(e) => setLt(Number(e.target.value))} className="w-full" /> {fmt(Lt)} см</label>
        <p className="text-xs text-muted-foreground sm:col-span-2">
          Об’єктив дає дійсне збільшене перевернуте зображення A₁B₁; окуляр працює як лупа і дає уявне зображення A₂B₂. Збільшення мікроскопа Γ = Γ₁ · Γ₂, де Γ₁ = A₁B₁ : AB, Γ₂ = 25 см : F₂.
          Розміри A₁B₁ вимірюйте за сіткою (по вертикалі одна велика клітинка — 1 см).
        </p>
      </div>
    </div>
  );
}

function Pick<T extends number>({ label, v, set, opts, unit }: { label: string; v: T; set: (v: T) => void; opts: T[]; unit: string }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1">{label}:</span>
      {opts.map((o) => (
        <button key={o} type="button" className={btn} aria-pressed={v === o} onClick={() => set(o)}>{String(o).replace(".", ",")} {unit}</button>
      ))}
    </div>
  );
}
