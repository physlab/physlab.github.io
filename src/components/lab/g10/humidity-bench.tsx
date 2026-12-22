import { useEffect, useRef, useState } from "react";
import { ModelButton } from "./kit";

/*
 * Модель «Психрометр» (10 клас, № 7). Два однакові термометри (поділка 1 °C) з лупами.
 * Умови в «кабінеті» випадкові: t сух = 18…24 °C, різниця показів 3…7 °C.
 * Після обгортання вологою марлею вологий термометр поступово охолоджується
 * (час пришвидшено: 1 с моделі ≈ 1 хв).
 */

function newRoom() {
  return { tdry: 18 + Math.floor(Math.random() * 7), dt: 3 + Math.floor(Math.random() * 5) };
}

function Thermo({ x, t, label }: { x: number; t: number; label: string }) {
  const Y0 = 330, K = 5.6; // px на °C, шкала 0…50
  const y = (v: number) => Y0 - v * K;
  return (
    <g>
      <rect x={x - 18} y={y(52)} width="36" height={Y0 - y(52) + 26} rx="6" fill="#f8fafc" stroke="#94a3b8" />
      <rect x={x - 4} y={y(50)} width="8" height={Y0 - y(50)} rx="4" fill="#ffffff" stroke="#111827" strokeWidth="1" />
      <rect x={x - 2} y={y(t)} width="4" height={Y0 - y(t)} fill="#dc2626" />
      <circle cx={x} cy={Y0 + 8} r="8" fill="#dc2626" stroke="#111827" />
      {Array.from({ length: 51 }, (_, i) => i).map((v) => (
        <g key={v}>
          <line x1={x + 5} x2={x + (v % 10 === 0 ? 14 : v % 5 === 0 ? 11 : 8)} y1={y(v)} y2={y(v)} stroke="#111827" strokeWidth="0.6" />
          {v % 10 === 0 && <text x={x - 8} y={y(v) + 3} fontSize="8" textAnchor="end">{v}</text>}
        </g>
      ))}
      <text x={x} y={y(52) - 8} fontSize="12" textAnchor="middle">{label}</text>
    </g>
  );
}

function Loupe({ cx, cy, t, id, label }: { cx: number; cy: number; t: number; id: string; label: string }) {
  const R = 62, Z = 18; // px на °C
  const ly = (v: number) => cy - (v - t) * Z;
  return (
    <g>
      <defs><clipPath id={id}><circle cx={cx} cy={cy} r={R} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect x={cx - R} y={cy - R} width={2 * R} height={2 * R} fill="#ffffff" />
        <rect x={cx - 26} y={cy} width="12" height={R + 4} fill="#dc2626" />
        <rect x={cx - 26} y={cy - R - 4} width="12" height={R + 4} fill="#fee2e2" />
        {Array.from({ length: 9 }, (_, i) => Math.round(t) - 4 + i).map((v) => (
          <g key={v}>
            <line x1={cx - 12} x2={cx + (v % 5 === 0 ? 22 : 10)} y1={ly(v)} y2={ly(v)} stroke="#111827" strokeWidth="1.4" />
            {v % 2 === 0 && <text x={cx + 26} y={ly(v) + 5} fontSize="14">{v}</text>}
          </g>
        ))}
      </g>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#334155" strokeWidth="5" />
      <text x={cx} y={cy + R + 18} fontSize="11" textAnchor="middle" fill="#475569">{label}</text>
    </g>
  );
}

export function HumidityBench() {
  const [room, setRoom] = useState(newRoom);
  const [wet, setWet] = useState(false);
  const [tw, setTw] = useState(room.tdry);
  const [mins, setMins] = useState(0);
  const raf = useRef(0);

  useEffect(() => {
    if (!wet) return;
    const t0 = performance.now();
    const from = room.tdry;
    const tick = (now: number) => {
      const s = (now - t0) / 1000;
      setMins(Math.min(15, s));
      setTw(room.tdry - room.dt + (from - (room.tdry - room.dt)) * Math.exp(-s / 1.6));
      if (s < 15) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [wet, room]);

  const reset = (r = room) => {
    cancelAnimationFrame(raf.current);
    setWet(false);
    setTw(r.tdry);
    setMins(0);
  };

  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 640 400" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif"
        aria-label={`Психрометр. ${wet ? `Вологий термометр обгорнуто марлею, минуло ${Math.round(mins)} хв.` : "Обидва термометри сухі."}`}>
        <rect width="640" height="400" rx="12" fill="#ffffff" stroke="#94a3b8" />
        {/* штатив */}
        <rect x="140" y="20" width="8" height="360" fill="#94a3b8" />
        <rect x="80" y="374" width="160" height="10" rx="3" fill="#64748b" />
        <rect x="70" y="80" width="150" height="6" fill="#64748b" />
        <Thermo x={95} t={room.tdry} label="сухий" />
        <Thermo x={195} t={wet ? tw : room.tdry} label="вологий" />
        {/* марля і склянка */}
        {wet && <path d="M188 330 q7 -6 14 0 v18 q-7 6 -14 0 z M195 346 q-3 20 2 30" fill="#f1f5f9" stroke="#94a3b8" />}
        <path d="M175 360 h40 l-3 24 h-34 z" fill="#bae6fd" stroke="#334155" />
        <Loupe cx={360} cy={170} t={room.tdry} id="hum-l1" label="лупа: сухий термометр, °C" />
        <Loupe cx={530} cy={170} t={wet ? tw : room.tdry} id="hum-l2" label="лупа: вологий термометр, °C" />
        {wet && (
          <text x="300" y="330" fontSize="14" fill={mins >= 7 ? "#15803d" : "#b45309"}>
            минуло {Math.floor(mins)} хв {mins >= 7 ? "— покази встановилися" : "— стовпчик опускається…"}
          </text>
        )}
        <text x="300" y="40" fontSize="13" fill="#475569">Поділка шкали термометрів — 1 °C</text>
      </svg>

      <div data-html2canvas-ignore className="mt-3 flex flex-wrap gap-2">
        <ModelButton onClick={() => setWet(true)} disabled={wet}>Обгорнути вологою марлею</ModelButton>
        <ModelButton onClick={() => reset()} disabled={!wet}>Зняти марлю</ModelButton>
        <ModelButton onClick={() => { const r = newRoom(); setRoom(r); reset(r); }}>Інший день (нові умови)</ModelButton>
      </div>
    </div>
  );
}
