import { useEffect, useRef, useState } from "react";
import { LoupeMeniscus, MeniscusHint, WaterColumn } from "./meniscus";

/*
 * Модель «Калориметр, мірний циліндр і термометр» (8 клас, лабораторні № 3, 4, 5).
 *  mode="mixing" — змішування холодної та гарячої води (№ 3);
 *  mode="heat"   — металеве тіло з окропу у воду (№ 4, питома теплоємність);
 *  mode="ice"    — лід у теплу воду (№ 5, питома теплота плавлення).
 * Температура встановлюється поступово (≈ 3 с); є невеликі втрати тепла в довкілля,
 * як у справжньому калориметрі. Термометр — з лупою (ціна поділки 1 °C).
 */

const C_W = 4200;
const LAMBDA = 332000;
const BODIES = {
  al: { name: "Тіло 1", c: 920, m: 80, color: "#cbd5e1" },
  steel: { name: "Тіло 2", c: 500, m: 150, color: "#94a3b8" },
  brass: { name: "Тіло 3", c: 400, m: 160, color: "#eab308" },
} as const;
type BodyKey = keyof typeof BODIES;
export type CalorimeterMode = "mixing" | "heat" | "ice";

type State = {
  cyl: number; // мл у циліндрі
  cal: number; // мл у калориметрі
  tCyl: number;
  target: number; // температура в калориметрі, до якої все йде
  thermo: "cyl" | "cal";
  body: "none" | "kettle" | "cal" | "scale";
  ice: "none" | "cal";
  step: number;
};

function init(mode: CalorimeterMode, v: number): State {
  if (mode === "mixing") return { cyl: v, cal: 100, tCyl: 18, target: 67, thermo: "cyl", body: "none", ice: "none", step: 0 };
  if (mode === "heat") return { cyl: v, cal: 0, tCyl: 20, target: 20, thermo: "cyl", body: "kettle", ice: "none", step: 0 };
  return { cyl: v, cal: 0, tCyl: 41, target: 41, thermo: "cyl", body: "none", ice: "none", step: 0 };
}

const fmt = (x: number) => String(Math.round(x));

export function CalorimeterBench({ mode, simple = false }: { mode: CalorimeterMode; simple?: boolean }) {
  const volumes = mode === "mixing" ? [60, 70, 80] : [100, 120, 150];
  const [v, setV] = useState(volumes[volumes.length - 1]);
  const [bodyKey, setBodyKey] = useState<BodyKey>("al");
  const [s, setS] = useState<State>(() => init(mode, volumes[volumes.length - 1]));
  const [tCal, setTCal] = useState(s.target);
  const [settled, setSettled] = useState(true);
  const raf = useRef(0);
  const body = BODIES[bodyKey];
  const ICE_M = 25;

  // температура в калориметрі плавно наближається до target
  useEffect(() => {
    setSettled(false);
    const from = tCal;
    const t0 = performance.now();
    const dur = 3000;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      setTCal(from + (s.target - from) * e);
      if (k < 1) raf.current = requestAnimationFrame(tick);
      else setSettled(true);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.target, s.step]);

  const reset = (nv = v, nb = bodyKey) => {
    setV(nv);
    setBodyKey(nb);
    const st = init(mode, nv);
    setS(st);
    setTCal(st.target);
  };

  // ---- дії ----
  const pourCold = () => {
    // № 3: холодна вода з циліндра в калориметр
    const t = (s.cyl * s.tCyl + s.cal * s.target) / (s.cyl + s.cal) - 1.2;
    setS({ ...s, cal: s.cal + s.cyl, cyl: 0, target: t, thermo: "cal", step: s.step + 1 });
  };
  const pourIn = () => setS({ ...s, cal: s.cyl, cyl: 0, target: s.tCyl, thermo: "cal", step: s.step + 1 });
  const pourBack = () => setS({ ...s, cyl: s.cal + 0, cal: 0, thermo: "cyl", step: s.step + 1, tCyl: tCal });
  const dropBody = () => {
    const mw = s.cal / 1000;
    const mb = body.m / 1000;
    const t = (C_W * mw * s.target + body.c * mb * 100) / (C_W * mw + body.c * mb) - 0.3;
    setS({ ...s, body: "cal", target: t, thermo: "cal", step: s.step + 1 });
  };
  const weighBody = () => setS({ ...s, body: "scale", step: s.step + 1 });
  const dropIce = () => {
    const mw = s.cal / 1000;
    const mi = ICE_M / 1000;
    const t = (C_W * mw * s.target - LAMBDA * mi) / (C_W * (mw + mi)) + 0.4;
    setS({ ...s, ice: "cal", cal: s.cal + ICE_M, target: t, thermo: "cal", step: s.step + 1 });
  };

  const thermoT = s.thermo === "cal" ? tCal : s.tCyl;
  const reading = settled || s.thermo === "cyl" ? fmt(thermoT) : "…";

  // ---- геометрія ----
  const cylX = 60, cylW = 70, cylBottom = 470, mlPx = 1.3; // 0–250 мл
  const cylY = (ml: number) => cylBottom - ml * mlPx;
  const calX = 250, calW = 150, calBottom = 470;
  const calLevel = calBottom - Math.min(200, s.cal * 0.75);
  const thX = s.thermo === "cal" ? calX + calW / 2 + 30 : cylX + cylW / 2;
  const thBottom = s.thermo === "cal" ? calBottom - 20 : cylBottom - 20;
  const degPx = 2.6;
  const thY = (t: number) => thBottom - 10 - t * degPx;

  const btn =
    "rounded-lg border-2 border-slate-500 px-3 py-2 font-medium disabled:opacity-40 " +
    "aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white " +
    (simple ? "min-h-14 text-lg" : "text-sm");
  const B = (label: string, on: () => void, disabled?: boolean, pressed?: boolean) => (
    <button key={label} type="button" className={btn} onClick={on} disabled={disabled} aria-pressed={pressed}>
      {label}
    </button>
  );

  const ticks = Array.from({ length: 13 }, (_, i) => Math.round(thermoT) - 6 + i);

  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 640 560" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={`Мірний циліндр: ${s.cyl} мл. Калориметр: ${s.cal} мл. Термометр ${s.thermo === "cal" ? "у калориметрі" : "у циліндрі"}: ${settled ? `${reading} °C` : "температура змінюється"}.${s.body === "scale" ? ` Терези: ${body.m} г.` : ""}`}>
        <rect width="640" height="560" rx="12" fill="#ffffff" stroke="#94a3b8" />
        <rect x="20" y="472" width="600" height="10" fill="#b08a5a" />

        {/* мірний циліндр */}
        {s.cyl > 0 && <WaterColumn x={cylX} w={cylW} y={cylY(s.cyl)} bottom={cylBottom} d={6} fill="#bae6fd" opacity={1} />}
        <path d={`M${cylX} ${cylY(250) - 10} V${cylBottom} H${cylX + cylW} V${cylY(250) - 10}`} fill="none" stroke="#334155" strokeWidth="3" />
        {Array.from({ length: 26 }, (_, i) => i * 10).map((ml) => (
          <g key={ml}>
            <line x1={cylX + cylW} x2={cylX + cylW - (ml % 50 ? 8 : 16)} y1={cylY(ml)} y2={cylY(ml)} stroke="#111827" />
            {ml % 50 === 0 && <text x={cylX + cylW + 5} y={cylY(ml) + 4} fontSize="12">{ml}</text>}
          </g>
        ))}
        <text x={cylX} y={cylY(250) - 18} fontSize="13">мл</text>
        <text x={cylX - 10} y="505" fontSize="13">Мірний циліндр</text>

        {/* калориметр */}
        <rect x={calX - 12} y={calBottom - 230} width={calW + 24} height="230" rx="8" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
        <rect x={calX} y={calBottom - 215} width={calW} height="215" fill="#f8fafc" stroke="#64748b" />
        <rect x={calX + 1} y={calLevel} width={calW - 2} height={calBottom - calLevel} fill={tCal > 45 ? "#fecaca" : "#bae6fd"} style={{ transition: "all 1s" }} />
        {s.ice === "cal" && !settled && (
          <g>
            <rect x={calX + 30} y={calLevel - 6} width="22" height="18" rx="3" fill="#e0f2fe" stroke="#38bdf8" />
            <rect x={calX + 60} y={calLevel - 4} width="18" height="15" rx="3" fill="#e0f2fe" stroke="#38bdf8" />
          </g>
        )}
        {s.body === "cal" && <rect x={calX + 40} y={calBottom - 45} width="36" height="36" rx="4" fill={body.color} stroke="#111827" strokeWidth="2" />}
        <line x1={calX + 20} y1={calBottom - 250} x2={calX + 20} y2={calBottom - 15} stroke="#475569" strokeWidth="3" />
        <text x={calX + 10} y="505" fontSize="13">Калориметр</text>

        {/* чайник з окропом / тіло на терезах / лід */}
        {mode === "heat" && (
          <g>
            <path d="M470 400 h90 v70 h-90 z" fill="#fca5a5" stroke="#334155" strokeWidth="2" />
            <text x="476" y="392" fontSize="12">Окріп, 100 °C</text>
            {s.body === "kettle" && <rect x="497" y="420" width="36" height="36" rx="4" fill={body.color} stroke="#111827" strokeWidth="2" />}
            <rect x="460" y="240" width="110" height="50" rx="6" fill="#cbd5e1" stroke="#334155" />
            <rect x="475" y="250" width="80" height="28" fill="#14532d" />
            <text x="515" y="270" fontSize="18" textAnchor="middle" fill="#bbf7d0">{s.body === "scale" ? `${body.m} г` : "0 г"}</text>
            {s.body === "scale" && <rect x="497" y="204" width="36" height="36" rx="4" fill={body.color} stroke="#111827" strokeWidth="2" />}
            <text x="468" y="306" fontSize="12">Терези</text>
          </g>
        )}
        {mode === "ice" && s.ice === "none" && (
          <g>
            <rect x="470" y="420" width="100" height="50" rx="6" fill="#e0f2fe" stroke="#334155" />
            <rect x="490" y="428" width="22" height="18" rx="3" fill="#ffffff" stroke="#38bdf8" />
            <rect x="520" y="430" width="18" height="15" rx="3" fill="#ffffff" stroke="#38bdf8" />
            <text x="470" y="412" fontSize="12">Лід, 0 °C</text>
          </g>
        )}

        {/* термометр */}
        <g style={{ transition: "transform 0.8s" }}>
          <rect x={thX - 6} y={thY(100) - 10} width="12" height={thBottom - thY(100) + 10} rx="6" fill="#ffffff" stroke="#111827" strokeWidth="1.5" />
          <rect x={thX - 2.5} y={thY(thermoT)} width="5" height={thBottom - thY(thermoT)} fill="#dc2626" />
          <circle cx={thX} cy={thBottom + 4} r="9" fill="#dc2626" stroke="#111827" strokeWidth="1.5" />
          {[0, 20, 40, 60, 80, 100].map((t) => (
            <g key={t}>
              <line x1={thX + 6} x2={thX + 12} y1={thY(t)} y2={thY(t)} stroke="#111827" />
              <text x={thX + 14} y={thY(t) + 4} fontSize="10">{t}</text>
            </g>
          ))}
        </g>

        {/* лупа на рівень води в мірному циліндрі */}
        <defs>
          <clipPath id={`cyl-loupe-${mode}`}><circle cx="250" cy="120" r="65" /></clipPath>
        </defs>
        <g clipPath={`url(#cyl-loupe-${mode})`}>
          <rect x="185" y="55" width="130" height="130" fill="#ffffff" />
          {s.cyl > 0 ? (
            <>
              <LoupeMeniscus cx={250} cy={120} r={65} />
              {Array.from({ length: 9 }, (_, i) => Math.round(s.cyl / 5) * 5 - 20 + i * 5).filter((ml) => ml >= 0).map((ml) => {
                const yy = 120 + (s.cyl - ml) * 4;
                return (
                  <g key={ml}>
                    <line x1="279" x2={ml % 10 ? 266 : 256} y1={yy} y2={yy} stroke="#111827" strokeWidth="1.3" />
                    {ml % 10 === 0 && <text x="226" y={yy + 5} fontSize="14" textAnchor="middle">{ml}</text>}
                  </g>
                );
              })}
            </>
          ) : (
            <text x="250" y="125" fontSize="12" textAnchor="middle" fill="#64748b">циліндр порожній</text>
          )}
        </g>
        <circle cx="250" cy="120" r="65" fill="none" stroke="#334155" strokeWidth="5" />
        <text x="196" y="200" fontSize="12" fill="#475569">лупа: циліндр, мл</text>
        <MeniscusHint x={20} y={528} size={13} />

        {/* лупа на термометр */}
        <defs>
          <clipPath id={`cal-loupe-${mode}`}><circle cx="520" cy="110" r="80" /></clipPath>
        </defs>
        <g clipPath={`url(#cal-loupe-${mode})`}>
          <rect x="440" y="30" width="160" height="160" fill="#ffffff" />
          <rect x="505" y="110" width="16" height="100" fill="#dc2626" />
          <rect x="505" y="30" width="16" height="80" fill="#fee2e2" />
          {ticks.map((t) => {
            const yy = 110 - (t - thermoT) * 13;
            return (
              <g key={t}>
                <line x1="521" x2={t % 5 === 0 ? 545 : 535} y1={yy} y2={yy} stroke="#111827" strokeWidth="1.3" />
                {t % 5 === 0 && <text x="550" y={yy + 6} fontSize="17">{t}</text>}
              </g>
            );
          })}
        </g>
        <circle cx="520" cy="110" r="80" fill="none" stroke="#334155" strokeWidth="6" />
        <text x="470" y="212" fontSize="12" fill="#475569">лупа: термометр, °C</text>

        <text x="20" y="30" fontSize="15" fontWeight="700" fill={settled ? "#15803d" : "#b45309"}>
          {settled ? "Температура встановилась — можна зчитувати" : "Перемішуємо… зачекайте"}
        </text>
      </svg>

      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <div className="flex flex-wrap gap-2">
          {mode === "mixing" && (
            <>
              {B("Термометр у циліндрі", () => setS({ ...s, thermo: "cyl" }), s.cyl === 0, s.thermo === "cyl")}
              {B("Термометр у калориметрі", () => setS({ ...s, thermo: "cal" }), false, s.thermo === "cal")}
              {B("Влити холодну воду в калориметр", pourCold, s.cyl === 0 || s.step > 0)}
              {B("Перелити все в циліндр", pourBack, s.cal === 0 || s.cyl > 0 || !settled)}
            </>
          )}
          {mode === "heat" && (
            <>
              {B("Перелити воду в калориметр", pourIn, s.cyl === 0)}
              {B("Опустити тіло з окропу", dropBody, s.cal === 0 || s.body !== "kettle" || !settled)}
              {B("Витягти й зважити тіло", weighBody, s.body !== "cal" || !settled)}
            </>
          )}
          {mode === "ice" && (
            <>
              {B("Перелити воду в калориметр", pourIn, s.cyl === 0 || s.cal > 0)}
              {B("Покласти лід", dropIce, s.cal === 0 || s.ice === "cal" || !settled)}
              {B("Перелити все в циліндр", pourBack, s.ice !== "cal" || !settled || s.cal === 0)}
            </>
          )}
          {B("Почати спочатку", () => reset())}
        </div>
        {!simple && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>{mode === "mixing" ? "Холодної води в циліндрі:" : "Води в циліндрі:"}</span>
            {volumes.map((x) => B(`${x} мл`, () => reset(x), false, v === x))}
            {mode === "heat" && (
              <>
                <span className="ml-2">Тіло:</span>
                {(Object.keys(BODIES) as BodyKey[]).map((k) => B(BODIES[k].name, () => reset(v, k), false, bodyKey === k))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
