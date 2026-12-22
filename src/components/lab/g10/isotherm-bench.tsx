import { useMemo, useState } from "react";
import { ModelButton } from "./kit";
import { WaterColumn } from "../meniscus";

/*
 * Модель «Закон Бойля — Маріотта» (10 клас, № 6). Скляна трубка завдовжки 50 см,
 * запаяна зверху, занурена відкритим кінцем у посудину з водою (висота 45 см).
 * Глибина занурення d задається повзунком; рівень води в трубці нижчий за рівень у
 * посудині на h, де p_атм·L₀ = (p_атм + ρgh)(L₀ − d + h). Лінійка з поділкою 1 мм
 * і лупа на три місця зчитування.
 */

const L0 = 0.5;
const RHO_G = 1000 * 9.8;
const VESSEL_H = 0.45;
const WATER = 0.42; // рівень води в посудині від дна, м

export function IsothermBench() {
  const patm = useMemo(() => Math.round((99 + Math.random() * 3) * 10) / 10, []); // кПа
  const [d, setD] = useState(0.38);
  const [loupe, setLoupe] = useState<"top" | "inner" | "outer">("inner");

  const P = patm * 1000;
  const c = L0 - d;
  const h = (-(P + RHO_G * c) + Math.sqrt((P + RHO_G * c) ** 2 + 4 * RHO_G * P * d)) / (2 * RHO_G);
  const l = c + h; // стовпчик повітря
  // положення (від дна посудини, м)
  const tubeBottom = WATER - d;
  const innerLevel = WATER - h;
  const tubeTop = tubeBottom + L0;

  const S = 400; // px на метр
  const BOT = 395; // y дна посудини
  const Y = (m: number) => BOT - m * S;
  const VX = 170, VW = 120; // посудина
  const TX = VX + VW / 2 - 9, TW = 18; // трубка
  const RX = VX + VW + 16; // лінійка

  const target = loupe === "top" ? tubeTop : loupe === "inner" ? innerLevel : WATER;
  const LCX = 500, LCY = 190, LR = 90, Z = 14; // лупа: 14 px на мм
  const ly = (m: number) => LCY - (m - target) * 1000 * Z;

  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 640 420" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={`Трубка занурена у воду. Барометр: ${String(patm).replace(".", ",")} кПа. Лупа: ${loupe === "top" ? "верх трубки" : loupe === "inner" ? "рівень води в трубці" : "рівень води в посудині"}.`}>
        <rect width="640" height="420" rx="12" fill="#ffffff" stroke="#94a3b8" />
        {/* штатив */}
        <rect x="60" y="20" width="10" height={BOT - 10} fill="#94a3b8" />
        <rect x="40" y={BOT + 2} width="280" height="10" rx="3" fill="#64748b" />
        <rect x="60" y={Y(tubeTop) + 20} width={TX - 50} height="6" fill="#64748b" />
        {/* посудина з водою */}
        <WaterColumn x={VX} w={VW} y={Y(WATER)} bottom={BOT} d={4} />
        <path d={`M${VX} ${Y(VESSEL_H)} V${BOT} H${VX + VW} V${Y(VESSEL_H)}`} fill="none" stroke="#334155" strokeWidth="3" />
        {/* трубка: повітря і вода */}
        <rect x={TX} y={Y(tubeTop)} width={TW} height={(tubeTop - innerLevel) * S} fill="#f8fafc" />
        <rect x={TX} y={Y(innerLevel)} width={TW} height={(innerLevel - tubeBottom) * S} fill="#38bdf8" opacity="0.7" />
        <path d={`M${TX} ${Y(tubeBottom)} V${Y(tubeTop) + 6} Q${TX} ${Y(tubeTop)} ${TX + TW / 2} ${Y(tubeTop)} Q${TX + TW} ${Y(tubeTop)} ${TX + TW} ${Y(tubeTop) + 6} V${Y(tubeBottom)}`} fill="none" stroke="#334155" strokeWidth="2" />
        {/* лінійка з поділкою 1 мм (від дна посудини) */}
        <rect x={RX} y={Y(0.9)} width="34" height={0.9 * S} fill="#fde68a" stroke="#334155" />
        {Array.from({ length: 181 }, (_, i) => i * 5).map((mm) => (
          <line key={mm} x1={RX} x2={RX + (mm % 10 === 0 ? 14 : 8)} y1={Y(mm / 1000)} y2={Y(mm / 1000)} stroke="#111827" strokeWidth={mm % 10 === 0 ? 0.8 : 0.4} />
        ))}
        {Array.from({ length: 19 }, (_, i) => i * 5).map((cm) => (
          <text key={cm} x={RX + 17} y={Y(cm / 100) + 4} fontSize="9">{cm}</text>
        ))}
        <text x={RX} y={Y(0.9) - 6} fontSize="10">см</text>
        {/* мітка лупи */}
        <line x1={TX - 6} x2={RX + 34} y1={Y(target)} y2={Y(target)} stroke="#dc2626" strokeWidth="1" strokeDasharray="4 3" />

        {/* лупа */}
        <defs><clipPath id="iso-loupe"><circle cx={LCX} cy={LCY} r={LR} /></clipPath></defs>
        <g clipPath="url(#iso-loupe)">
          <rect x={LCX - LR} y={LCY - LR} width={2 * LR} height={2 * LR} fill="#ffffff" />
          {/* вода / повітря в околі мітки (вигляд біля трубки) */}
          {loupe === "outer" ? (
            <rect x={LCX - LR} y={ly(WATER)} width={2 * LR} height={LR * 2} fill="#bae6fd" />
          ) : loupe === "inner" ? (
            <rect x={LCX - 60} y={ly(innerLevel)} width="70" height={LR * 2} fill="#38bdf8" opacity="0.7" />
          ) : (
            <path d={`M${LCX - 60} ${LCY + LR} V${ly(tubeTop) + 24} Q${LCX - 60} ${ly(tubeTop)} ${LCX - 25} ${ly(tubeTop)} Q${LCX + 10} ${ly(tubeTop)} ${LCX + 10} ${ly(tubeTop) + 24} V${LCY + LR}`} fill="#f8fafc" stroke="#334155" strokeWidth="3" />
          )}
          {loupe !== "top" && loupe !== "outer" && (
            <>
              <line x1={LCX - 60} x2={LCX - 60} y1={LCY - LR} y2={LCY + LR} stroke="#334155" strokeWidth="3" />
              <line x1={LCX + 10} x2={LCX + 10} y1={LCY - LR} y2={LCY + LR} stroke="#334155" strokeWidth="3" />
            </>
          )}
          <rect x={LCX + 24} y={LCY - LR} width="60" height={2 * LR} fill="#fde68a" />
          {Array.from({ length: 15 }, (_, i) => Math.round(target * 1000) - 7 + i).map((mm) => (
            <g key={mm}>
              <line x1={LCX + 24} x2={LCX + 24 + (mm % 10 === 0 ? 30 : mm % 5 === 0 ? 20 : 12)} y1={ly(mm / 1000)} y2={ly(mm / 1000)} stroke="#111827" strokeWidth="1.4" />
              {mm % 10 === 0 && <text x={LCX + 58} y={ly(mm / 1000) + 5} fontSize="14">{mm / 10}</text>}
            </g>
          ))}
        </g>
        <circle cx={LCX} cy={LCY} r={LR} fill="none" stroke="#334155" strokeWidth="6" />
        <text x={LCX - 70} y={LCY + LR + 20} fontSize="12" fill="#475569">лупа: шкала в см, поділка 1 мм</text>

        {/* барометр */}
        <rect x="420" y="24" width="180" height="44" rx="8" fill="#0f172a" />
        <text x="430" y="40" fontSize="10" fill="#94a3b8">барометр</text>
        <text x="590" y="60" fontSize="20" fontFamily="'Courier New', monospace" fill="#86efac" textAnchor="end">{String(patm).replace(".", ",")} кПа</text>
      </svg>

      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm">Лупа:</span>
          <ModelButton onClick={() => setLoupe("top")} pressed={loupe === "top"}>верх трубки</ModelButton>
          <ModelButton onClick={() => setLoupe("inner")} pressed={loupe === "inner"}>рівень води в трубці</ModelButton>
          <ModelButton onClick={() => setLoupe("outer")} pressed={loupe === "outer"}>рівень води в посудині</ModelButton>
        </div>
        <label className="flex flex-wrap items-center gap-2 text-sm">
          Глибина занурення трубки:
          <input type="range" min={0.05} max={0.4} step={0.01} value={d} onChange={(e) => setD(Number(e.target.value))} className="w-56" />
        </label>
        <p className="text-sm text-muted-foreground">
          Висота стовпчика повітря <i>l</i> = (верх трубки) − (рівень води в трубці); різниця рівнів <i>h</i> = (рівень у посудині) − (рівень у трубці).
          Шкала лінійки відраховується від дна посудини.
        </p>
      </div>
    </div>
  );
}
