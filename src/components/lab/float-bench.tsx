import { useEffect, useState } from "react";
import { LoupeMeniscus, MeniscusHint, WaterColumn } from "./meniscus";

/* Пробірка з піском у мензурці. V0 = 50 см³, об'єм пробірки 20 см³, вода 1 г/см³. */
const V0 = 50;
const VP = 20;
const H = 130; // висота пробірки, px
const y = (v: number) => 500 - v * 4; // мензурка 0–100 см³
type Place = "air" | "water" | "scale";

export function FloatBench({ simple = false }: { simple?: boolean }) {
  const [m, setM] = useState(28);
  const [place, setPlace] = useState<Place>("air");
  const [settled, setSettled] = useState(true);

  useEffect(() => {
    setSettled(false);
    const t = setTimeout(() => setSettled(true), 1600);
    return () => clearTimeout(t);
  }, [m, place]);

  const inWater = place === "water";
  const level = inWater ? V0 + Math.min(m, VP) : V0;
  // нижній край пробірки: тоне, зависає або спливає
  const bottom = m > VP ? y(0) : m === VP ? 440 : y(level) + (H * m) / VP;
  const [tx, ty] = inWater ? [160, bottom] : place === "scale" ? [530, 430] : [160, 140];
  const sand = ((m - 12) / 16) * 90;

  const ticks = Array.from({ length: 21 }, (_, i) => Math.round(level) - 10 + i);
  const ly = y(level);
  const btn =
    "rounded-lg border-2 border-slate-500 px-3 py-2 font-medium disabled:opacity-40 " +
    "aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white " +
    (simple ? "min-h-14 text-lg" : "text-sm");
  const button = (label: string, on: () => void, pressed?: boolean, disabled?: boolean) => (
    <button key={label} type="button" className={btn} onClick={on} aria-pressed={pressed} disabled={disabled}>
      {label}
    </button>
  );

  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 640 560" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={`Мензурка з водою та пробірка з піском. ${
          settled ? `Рівень води ${level} см³.${place === "scale" ? ` Терези: ${m} г.` : ""}` : "Зачекайте."
        }`}>
        <rect width="640" height="560" rx="12" fill="#ffffff" stroke="#94a3b8" />
        <WaterColumn x={100} w={120} y={ly} bottom={500} d={8} fill="#bae6fd" opacity={1} />
        <path d="M100 90 V500 H220 V90" fill="none" stroke="#334155" strokeWidth="4" />
        {Array.from({ length: 21 }, (_, i) => i * 5).map((v) => (
          <g key={v}>
            <line x1="220" x2={v % 10 ? 210 : 202} y1={y(v)} y2={y(v)} stroke="#111827" />
            {v % 10 === 0 && <text x="228" y={y(v) + 5} fontSize="14">{v}</text>}
          </g>
        ))}
        <text x="228" y="80" fontSize="14">см³</text>

        {/* терези */}
        <rect x="465" y="430" width="130" height="10" fill="#475569" />
        <rect x="450" y="440" width="160" height="70" rx="8" fill="#cbd5e1" stroke="#334155" />
        <rect x="480" y="455" width="100" height="36" fill="#14532d" />
        <text x="530" y="481" fontSize="22" textAnchor="middle" fill="#bbf7d0">
          {place === "scale" && settled ? `${m} г` : "0 г"}
        </text>

        {/* пробірка з піском */}
        <g style={{ transform: `translate(${tx}px, ${ty}px)`, transition: "transform 1.4s ease-in-out" }}>
          <rect x="-22" y={-H} width="44" height={H} rx="16" fill="#ffffff" fillOpacity="0.55" stroke="#1f2937" strokeWidth="2" />
          <rect x="-19" y={-sand - 4} width="38" height={sand} rx="4" fill="#d4a24e" />
          <rect x="-18" y={-H - 12} width="36" height="14" fill="#7c2d12" />
        </g>

        {/* лупа на рівень води */}
        <defs>
          <clipPath id="fb-loupe-clip"><circle cx="360" cy="220" r="90" /></clipPath>
        </defs>
        <g clipPath="url(#fb-loupe-clip)">
          <rect x="270" y="130" width="180" height="180" fill="#ffffff" />
          <LoupeMeniscus cx={360} cy={220} r={90} />
          {ticks.map((v) => {
            const yy = 220 + (level - v) * 14;
            return (
              <g key={v}>
                <line x1="310" x2={v % 10 === 0 ? 372 : v % 5 === 0 ? 360 : 345} y1={yy} y2={yy} stroke="#111827" />
                {v % 5 === 0 && <text x="380" y={yy + 6} fontSize="18">{v}</text>}
              </g>
            );
          })}
          <line x1="270" x2="450" y1="220" y2="220" stroke="#dc2626" strokeWidth="1.5" />
        </g>
        <circle cx="360" cy="220" r="90" fill="none" stroke="#334155" strokeWidth="6" />
        <MeniscusHint x={272} y={334} size={13} />
      </svg>

      <p role="status" className="my-2 font-medium">
        {settled ? "Можна зчитувати" : "Зачекайте"}
      </p>

      <div data-html2canvas-ignore className="flex flex-wrap gap-2">
        {button("Опустити у воду", () => setPlace("water"), inWater)}
        {button("Витягти й протерти", () => setPlace("air"), place === "air")}
        {button("Покласти на терези", () => setPlace("scale"), place === "scale")}
        {simple ? (
          [[28, "Багато піску"], [20, "Середньо піску"], [14, "Мало піску"]].map(([v, label]) =>
            button(label as string, () => { setM(v as number); setPlace("air"); }, m === v))
        ) : (
          <>
            {button("− пісок (1 г)", () => setM(m - 1), undefined, inWater || m <= 12)}
            {button("+ пісок (1 г)", () => setM(m + 1), undefined, inWater || m >= 28)}
          </>
        )}
      </div>
    </div>
  );
}
