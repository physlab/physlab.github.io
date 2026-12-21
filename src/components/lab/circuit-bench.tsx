import { useEffect, useRef, useState, type ReactNode } from "react";

/*
 * Модель «Електричне коло» (8 клас, лабораторні № 6–10). Схема з умовними позначеннями,
 * цифрові амперметр і вольтметр.
 *  mode="av"       — резистор + реостат, амперметр і вольтметр (№ 6);
 *  mode="series"   — два резистори послідовно, амперметр у трьох місцях, вольтметр на R1/R2/обох (№ 7);
 *  mode="parallel" — дві лампи паралельно, амперметр у нерозгалуженій частині або в лампі 1/2 (№ 8);
 *  mode="power"    — лампа + реостат, номінальні 3,5 В / 0,28 А (№ 9);
 *  mode="heater"   — нагрівник у калориметрі з водою, секундомір і термометр (№ 10).
 * Джерело: ЕРС 4,5 В, внутрішній опір 0,5 Ом.
 */

export type CircuitMode = "av" | "series" | "parallel" | "power" | "heater";

const E = 4.5;
const r = 0.5;
const RHEO = [0, 2, 4, 6, 8, 10, 15, 20];

const ST = "#111827";
const W = 2.5;

/* ---------- умовні позначення (горизонтально, центр у (x, y)) ---------- */
function Wire({ d }: { d: string }) {
  return <path d={d} fill="none" stroke={ST} strokeWidth={W} strokeLinejoin="round" />;
}
function Resistor({ x, y, label, v = false, arrow = false, below = false }: { x: number; y: number; label: string; v?: boolean; arrow?: boolean; below?: boolean }) {
  return (
    <g>
      <g transform={`translate(${x} ${y}) rotate(${v ? 90 : 0})`}>
        <rect x="-26" y="-10" width="52" height="20" fill="#ffffff" stroke={ST} strokeWidth={W} />
        {arrow && <path d="M-30 20 L30 -20 M30 -20 l-11 1 M30 -20 l-3 10" stroke={ST} strokeWidth="2" fill="none" />}
      </g>
      {v ? (
        <text x={x + 24} y={y + 5} fontSize="14">{label}</text>
      ) : (
        <text x={x} y={below ? y + 28 : y - 16} fontSize="14" textAnchor="middle">{label}</text>
      )}
    </g>
  );
}
function Lamp({ x, y, label, glow }: { x: number; y: number; label: string; glow: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {glow > 0.05 && <circle r={18 + 14 * glow} fill="#fde047" opacity={0.25 + 0.5 * glow} />}
      <circle r="15" fill="#ffffff" stroke={ST} strokeWidth={W} />
      <path d="M-10.6 -10.6 L10.6 10.6 M10.6 -10.6 L-10.6 10.6" stroke={ST} strokeWidth="2" />
      <text x="0" y="34" fontSize="14" textAnchor="middle">{label}</text>
    </g>
  );
}
function Meter({ x, y, ch }: { x: number; y: number; ch: "A" | "V" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="16" fill={ch === "A" ? "#dbeafe" : "#dcfce7"} stroke={ST} strokeWidth={W} />
      <text x="0" y="6" fontSize="17" fontWeight="700" textAnchor="middle">{ch}</text>
    </g>
  );
}
function Source({ x, y }: { x: number; y: number }) {
  // вертикальна ділянка: довга пластина «+» зверху
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-22" y="-12" width="44" height="24" fill="#ffffff" />
      <line x1="-20" x2="20" y1="-5" y2="-5" stroke={ST} strokeWidth="2.5" />
      <line x1="-10" x2="10" y1="5" y2="5" stroke={ST} strokeWidth="5" />
      <text x="26" y="-2" fontSize="13">+</text>
      <text x="-40" y="5" fontSize="13">4,5 В</text>
    </g>
  );
}
function Switch({ x, y, on }: { x: number; y: number; on: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-24" y="-16" width="48" height="22" fill="#ffffff" />
      <circle cx="-20" cy="0" r="3" fill={ST} />
      <circle cx="20" cy="0" r="3" fill={ST} />
      <line x1="-20" y1="0" x2={on ? 20 : 16} y2={on ? 0 : -16} stroke={ST} strokeWidth={W} style={{ transition: "all 0.3s" }} />
      <text x="0" y="22" fontSize="12" textAnchor="middle">К</text>
    </g>
  );
}
function Dot({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r="4" fill={ST} />;
}

function Display({ x, y, ch, value, unit, w = 150 }: { x: number; y: number; ch: string; value: string; unit: string; w?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height="46" rx="8" fill="#0f172a" />
      <text x="12" y="30" fontSize="16" fill="#94a3b8">{ch}</text>
      <text x={w - 12} y="32" fontSize="24" fontFamily="'Courier New', monospace" fontWeight="700" fill="#86efac" textAnchor="end">
        {value} {unit}
      </text>
    </g>
  );
}

const f = (x: number, d: number) => x.toFixed(d).replace(".", ",");

/* ---------- модель ---------- */
export function CircuitBench({ mode, simple = false }: { mode: CircuitMode; simple?: boolean }) {
  const [on, setOn] = useState(false);
  const [rh, setRh] = useState(3); // індекс у RHEO
  const [aPos, setAPos] = useState<1 | 2 | 3>(1);
  const [vPos, setVPos] = useState<1 | 2 | 3>(3);
  // нагрівник
  const [time, setTime] = useState(0); // с
  const [heating, setHeating] = useState(false);
  const [vol, setVol] = useState(150);
  const raf = useRef(0);

  const Rr = RHEO[rh];

  // ---- розрахунок ----
  let I = 0, U = 0, I1 = 0, I2 = 0, U1 = 0, U2 = 0, glow1 = 0, glow2 = 0;
  if (mode === "av") {
    const R = 5;
    I = E / (r + R + Rr); U = I * R;
  } else if (mode === "series") {
    const R1 = 4, R2 = 6;
    I = E / (r + R1 + R2); U1 = I * R1; U2 = I * R2; U = U1 + U2;
  } else if (mode === "parallel") {
    const R1 = 10, R2 = 15;
    const Rp = (R1 * R2) / (R1 + R2);
    I = E / (r + Rp); U = I * Rp; I1 = U / R1; I2 = U / R2;
    glow1 = Math.min(1, I1 / 0.45); glow2 = Math.min(1, I2 / 0.45);
  } else if (mode === "power") {
    // опір нитки лампи зростає з нагріванням: R = 4 + 8,5·(I / 0,28)
    let Rl = 12.5;
    for (let k = 0; k < 30; k++) { I = E / (r + Rr + Rl); Rl = 4 + 8.5 * (I / 0.28); }
    U = I * Rl; glow1 = Math.min(1, I / 0.3);
  } else {
    const R = 2.5;
    I = E / (r + R); U = I * R;
  }
  if (!on) { I = U = I1 = I2 = U1 = U2 = 0; glow1 = glow2 = 0; }

  // нагрівник: вода 20 °C, ККД ≈ 76 %
  const mW = vol / 1000;
  const tWater = 20 + (0.76 * (E / 3) * ((2.5 * E) / 3) * time) / (4200 * mW);
  useEffect(() => {
    if (!heating) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTime((t) => Math.min(1200, t + dt * 60)); // 1 с моделі = 1 хв
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [heating]);

  const shownA = mode === "series" ? I : mode === "parallel" ? (aPos === 1 ? I : aPos === 2 ? I1 : I2) : I;
  const shownV = mode === "series" ? (vPos === 1 ? U1 : vPos === 2 ? U2 : U) : U;

  const btn =
    "rounded-lg border-2 border-slate-500 px-3 py-2 font-medium disabled:opacity-40 " +
    "aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white " +
    (simple ? "min-h-14 text-lg" : "text-sm");
  const B = (label: string, onClick: () => void, pressed?: boolean, disabled?: boolean) => (
    <button key={label} type="button" className={btn} onClick={onClick} aria-pressed={pressed} disabled={disabled}>
      {label}
    </button>
  );

  // ---- схема ----
  // контур: ліва сторона x=70 (джерело), верх y=90, права x=560, низ y=330
  const L = 70, T = 90, R = 560, Bt = 330;
  let scheme: ReactNode = null;

  if (mode === "av" || mode === "power" || mode === "heater") {
    const load = mode === "av" ? <Resistor x={400} y={T} label="R" /> : mode === "power" ? <Lamp x={400} y={T} label="Лампа" glow={glow1} /> : <Resistor x={400} y={T} label="" />;
    scheme = (
      <>
        <Wire d={`M${L} ${Bt} V${T} H${R} V${Bt} H${L}`} />
        <Source x={L} y={210} />
        <Switch x={150} y={T} on={on} />
        <Meter x={260} y={T} ch="A" />
        {load}
        {mode !== "heater" ? <Resistor x={R} y={210} label="Реостат" v arrow /> : null}
        {/* вольтметр паралельно до навантаження */}
        <Wire d={`M350 ${T} V${T - 50} H450 V${T}`} />
        <Dot x={350} y={T} />
        <Dot x={450} y={T} />
        <Meter x={400} y={T - 50} ch="V" />
        {mode === "heater" && (
          <g>
            <rect x="350" y={T + 30} width="100" height="70" rx="6" fill={tWater > 22 ? "#fecaca" : "#bae6fd"} stroke="#334155" strokeWidth="2" />
            <path d={`M375 ${T + 10} q 6 40 25 50 q 19 -10 25 -50`} fill="none" stroke="#b45309" strokeWidth="3" />
            <text x="400" y={T + 118} fontSize="12" textAnchor="middle">нагрівник у калориметрі з водою</text>
          </g>
        )}
      </>
    );
  } else if (mode === "series") {
    const ax = aPos === 1 ? 200 : aPos === 2 ? 390 : 300;
    const ay = aPos === 3 ? Bt : T;
    scheme = (
      <>
        <Wire d={`M${L} ${Bt} V${T} H${R} V${Bt} H${L}`} />
        <Source x={L} y={210} />
        <Switch x={130} y={T} on={on} />
        <Resistor x={300} y={T} label="R₁" below />
        <Resistor x={480} y={T} label="R₂" below />
        <Meter x={ax} y={ay} ch="A" />
        <text x={ax} y={ay + 34} fontSize="12" textAnchor="middle" fill="#2563eb">I{aPos === 3 ? "" : aPos === 1 ? "₁" : "₂"}</text>
        {/* вольтметр на R1, R2 або на обох */}
        {(() => {
          const x1 = vPos === 2 ? 440 : 255;
          const x2 = vPos === 1 ? 345 : 525;
          return (
            <>
              <Wire d={`M${x1} ${T} V${T - 50} H${x2} V${T}`} />
              <Dot x={x1} y={T} />
              <Dot x={x2} y={T} />
              <Meter x={(x1 + x2) / 2} y={T - 50} ch="V" />
            </>
          );
        })()}
      </>
    );
  } else {
    // паралельно: дві лампи у вертикальних гілках між вузлами (380,T) і (380,Bt)
    const ax = aPos === 1 ? 220 : aPos === 2 ? 400 : 520;
    const ay = aPos === 1 ? T : 270;
    scheme = (
      <>
        <Wire d={`M${L} ${Bt} V${T} H520 V${Bt} H${L}`} />
        <Wire d={`M400 ${T} V${Bt}`} />
        <Dot x={400} y={T} />
        <Dot x={400} y={Bt} />
        <Source x={L} y={210} />
        <Switch x={140} y={T} on={on} />
        <Lamp x={400} y={190} label="" glow={glow1} />
        <text x="372" y="196" fontSize="14" textAnchor="end">1</text>
        <Lamp x={520} y={190} label="" glow={glow2} />
        <text x="548" y="196" fontSize="14">2</text>
        <Meter x={ax} y={ay} ch="A" />
        {/* вольтметр паралельно до ламп */}
        <Wire d={`M300 ${T} V${Bt}`} />
        <Dot x={300} y={T} />
        <Dot x={300} y={Bt} />
        <Meter x={300} y={210} ch="V" />
      </>
    );
  }

  const mm = Math.floor(time / 60), ss = Math.floor(time % 60);

  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 640 470" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={`Електричне коло. Ключ ${on ? "замкнено" : "розімкнено"}. Амперметр: ${f(shownA, 2)} А. Вольтметр: ${f(shownV, 1)} В.${mode === "heater" ? ` Час ${mm} хв ${ss} с. Температура води ${f(tWater, 1)} °C.` : ""}`}>
        <rect width="640" height="470" rx="12" fill="#ffffff" stroke="#94a3b8" />
        {scheme}
        <Display x={40} y={390} ch="A" value={f(shownA, 2)} unit="А" w={170} />
        <Display x={225} y={390} ch="V" value={f(shownV, 1)} unit="В" w={170} />
        {mode === "heater" && (
          <>
            <Display x={410} y={390} ch="⏱" value={`${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`} unit="" w={190} />
            <Display x={410} y={336} ch="t" value={f(tWater, 1)} unit="°C" w={190} />
          </>
        )}
        {(mode === "av" || mode === "power") && (
          <text x="420" y="420" fontSize="14" fill="#475569">Реостат: {Rr} Ом</text>
        )}
        {mode === "power" && <text x="420" y="442" fontSize="13" fill="#475569">Лампа: 3,5 В; 0,28 А</text>}
        <text x="20" y="28" fontSize="15" fontWeight="700" fill={on ? "#15803d" : "#b45309"}>
          {on ? "Коло замкнено" : "Коло розімкнено"}
        </text>
      </svg>

      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <div className="flex flex-wrap gap-2">
          {B(on ? "Розімкнути ключ" : "Замкнути ключ", () => { setOn(!on); if (on) setHeating(false); }, on)}
          {mode === "heater" && (
            <>
              {B(heating ? "Зупинити секундомір" : "Запустити секундомір", () => setHeating(!heating), heating, !on && !heating)}
              {B("Почати спочатку", () => { setHeating(false); setTime(0); setOn(false); })}
            </>
          )}
        </div>
        {(mode === "av" || mode === "power") && (
          <div className="flex flex-wrap items-center gap-2">
            <span className={simple ? "text-lg" : "text-sm"}>Повзунок реостата:</span>
            {B("◀", () => setRh(Math.max(0, rh - 1)), undefined, rh === 0)}
            <b className={simple ? "text-xl" : ""}>{Rr} Ом</b>
            {B("▶", () => setRh(Math.min(RHEO.length - 1, rh + 1)), undefined, rh === RHEO.length - 1)}
          </div>
        )}
        {mode === "series" && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm">Амперметр:</span>
              {B("між джерелом і R₁ (I₁)", () => setAPos(1), aPos === 1)}
              {B("між R₁ і R₂ (I₂)", () => setAPos(2), aPos === 2)}
              {B("біля джерела (I)", () => setAPos(3), aPos === 3)}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm">Вольтметр:</span>
              {B("на R₁ (U₁)", () => setVPos(1), vPos === 1)}
              {B("на R₂ (U₂)", () => setVPos(2), vPos === 2)}
              {B("на обох (U)", () => setVPos(3), vPos === 3)}
            </div>
          </>
        )}
        {mode === "parallel" && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm">Амперметр:</span>
            {B("нерозгалужена частина (I)", () => setAPos(1), aPos === 1)}
            {B("лампа 1 (I₁)", () => setAPos(2), aPos === 2)}
            {B("лампа 2 (I₂)", () => setAPos(3), aPos === 3)}
          </div>
        )}
        {mode === "heater" && !simple && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>Води в калориметрі:</span>
            {[120, 150].map((x) => B(`${x} мл`, () => { setVol(x); setTime(0); setHeating(false); }, vol === x, heating))}
            <span className="text-muted-foreground">Початкова температура 20 °C. 1 с моделі = 1 хв.</span>
          </div>
        )}
      </div>
    </div>
  );
}
