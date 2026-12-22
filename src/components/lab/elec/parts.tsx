import { useRef, type PointerEvent as RPE, type ReactNode } from "react";
import { useOopLevel } from "../oop-context";

/*
 * Реалістичні електричні прилади для віртуальних моделей (SVG).
 * Звичайна робота — стрілочні прилади; ООП (будь-який рівень) — цифрові індикатори
 * з автоматичною межею. Клеми приладів розміщено однаково: «+» (або клеми меж) ліворуч,
 * «−» праворуч, тож провідники в обох режимах ідуть тими самими шляхами.
 * Розміри — у координатах viewBox моделі (звичайно 1000 × 760).
 */

export type Pt = readonly [number, number];

export function ElecDefs() {
  return (
    <defs>
      <linearGradient id="el-tbl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9e2d4" /><stop offset="1" stopColor="#d8cdb8" /></linearGradient>
      <linearGradient id="el-case" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4b5563" /><stop offset="1" stopColor="#1f2937" /></linearGradient>
      <linearGradient id="el-face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#f1f1ea" /></linearGradient>
      <linearGradient id="el-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity=".55" /><stop offset=".45" stopColor="#ffffff" stopOpacity="0" /></linearGradient>
      <linearGradient id="el-lcd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9d8b6" /><stop offset="1" stopColor="#aebf98" /></linearGradient>
      <linearGradient id="el-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde68a" /><stop offset=".5" stopColor="#d4a017" /><stop offset="1" stopColor="#92650a" /></linearGradient>
      <linearGradient id="el-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3f4f6" /><stop offset=".5" stopColor="#9ca3af" /><stop offset="1" stopColor="#6b7280" /></linearGradient>
      <linearGradient id="el-cer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fafaf9" /><stop offset=".5" stopColor="#e7e5e4" /><stop offset="1" stopColor="#a8a29e" /></linearGradient>
      <linearGradient id="el-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c08a52" /><stop offset="1" stopColor="#8a5a2b" /></linearGradient>
      <linearGradient id="el-batt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#374151" /><stop offset=".5" stopColor="#111827" /><stop offset="1" stopColor="#374151" /></linearGradient>
      <linearGradient id="el-dio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4b5563" /><stop offset=".5" stopColor="#0f0f10" /><stop offset="1" stopColor="#374151" /></linearGradient>
      <linearGradient id="el-copper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fdba74" /><stop offset=".5" stopColor="#c2410c" /><stop offset="1" stopColor="#7c2d12" /></linearGradient>
      <radialGradient id="el-knob" cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#6b7280" /><stop offset="1" stopColor="#111827" /></radialGradient>
      <radialGradient id="el-bulb" cx=".45" cy=".4" r=".6"><stop offset="0" stopColor="#ffffff" stopOpacity=".9" /><stop offset="1" stopColor="#e5e7eb" stopOpacity=".5" /></radialGradient>
      <filter id="el-sh" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity=".28" /></filter>
    </defs>
  );
}

/** Градієнти для всіх моделей сторінки (вставляється один раз у шапці роботи).
 *  Потрібні, коли перша модель із такими id прихована (display: none) — тоді її градієнти не діють. */
export function GlobalElecDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
      <ElecDefs />
    </svg>
  );
}

/** Полотно моделі: стіл, градієнти; data-pdf-svg — потрапляє у PDF */
export function Bench({ w = 1000, h = 760, label, children }: { w?: number; h?: number; label: string; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full touch-none select-none" role="img" aria-label={label} data-pdf-svg fontFamily="Arial, Helvetica, sans-serif">
      <ElecDefs />
      <rect width={w} height={h} rx="14" fill="url(#el-tbl)" />
      {children}
    </svg>
  );
}

export function Caption({ x, y, children, anchor = "middle" }: { x: number; y: number; children: ReactNode; anchor?: "start" | "middle" | "end" }) {
  return <text x={x} y={y} fontSize="15" fontWeight="700" textAnchor={anchor} fill="#374151">{children}</text>;
}

export function Terminal({ at, color = "#111827", label, ly = -18, onClick, active, dark }: { at: Pt; color?: string; label?: string; ly?: number; onClick?: () => void; active?: boolean; dark?: boolean }) {
  const [x, y] = at;
  return (
    <g onClick={onClick} style={onClick ? { cursor: "pointer" } : undefined}>
      {active && <circle cx={x} cy={y} r="17" fill="none" stroke="#facc15" strokeWidth="3" />}
      <circle cx={x} cy={y} r="11" fill={color} stroke="#111" strokeWidth="1.5" />
      <circle cx={x} cy={y} r="5" fill="#d1d5db" stroke="#374151" />
      <circle cx={x - 3} cy={y - 3} r="2" fill="#fff" opacity=".6" />
      {label && <text x={x} y={y + ly} fontSize="13" fontWeight="700" textAnchor="middle" fill={dark ?? ly >= 0 ? "#374151" : "#f9fafb"}>{label}</text>}
    </g>
  );
}

/** З’єднувальний провід (кубічна крива). c1, c2 — контрольні точки; без них — легкий прогин униз */
export function Wire({ from, to, c1, c2, color = "#dc2626" }: { from: Pt; to: Pt; c1?: Pt; c2?: Pt; color?: string }) {
  const sag = Math.min(120, Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.25);
  const p1 = c1 ?? [from[0] + (to[0] - from[0]) * 0.25, Math.max(from[1], to[1]) + sag];
  const p2 = c2 ?? [from[0] + (to[0] - from[0]) * 0.75, Math.max(from[1], to[1]) + sag];
  const d = `M${from[0]},${from[1]} C${p1[0]},${p1[1]} ${p2[0]},${p2[1]} ${to[0]},${to[1]}`;
  return (
    <g pointerEvents="none">
      <path d={d} fill="none" stroke="#111" strokeWidth="8" strokeLinecap="round" opacity=".55" />
      <path d={d} fill="none" stroke={color} strokeWidth="5.5" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity=".35" transform="translate(-1,-1.5)" />
    </g>
  );
}

/** Провід через кілька точок (плавна крива Catmull-Rom) — щоб обійти прилади */
export function Cable({ pts, color = "#dc2626" }: { pts: Pt[]; color?: string }) {
  let d = `M${pts[0]![0]},${pts[0]![1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]!, p1 = pts[i]!, p2 = pts[i + 1]!, p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return (
    <g pointerEvents="none">
      <path d={d} fill="none" stroke="#111" strokeWidth="8" strokeLinecap="round" opacity=".55" />
      <path d={d} fill="none" stroke={color} strokeWidth="5.5" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity=".35" transform="translate(-1,-1.5)" />
    </g>
  );
}

/** Клемна колодка (вузол розгалуження) */
export function Junction({ at, label }: { at: Pt; label?: string }) {
  return (
    <g>
      <rect x={at[0] - 22} y={at[1] - 16} width="44" height="32" rx="5" fill="#d6d3d1" stroke="#78716c" filter="url(#el-sh)" />
      <Terminal at={at} />
      {label && <text x={at[0]} y={at[1] + 34} fontSize="12" fontWeight="700" textAnchor="middle" fill="#374151">{label}</text>}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/*  Вимірювальні прилади                                               */
/* ------------------------------------------------------------------ */

export type MeterTerm = { dx: number; label: string; color?: string; id?: string };

export interface MeterSpec {
  title: string;
  /** Позначення на шкалі: V, mA, A, μA, G */
  unit: string;
  /** Одиниця для цифрового індикатора: «В», «мА» … */
  dunit: string;
  /** Кінцеве значення шкали (у тих самих одиницях, що й value) */
  max: number;
  /** Підписи великих поділок шкали (від 0 до max або від −max до max для G) */
  labels: string[];
  /** Клеми стрілочного приладу (ліворуч — «+»/межі, праворуч — «−») */
  terms: MeterTerm[];
  /** Знаків після коми на цифровому індикаторі */
  decimals?: number;
  /** Нуль посередині шкали (гальванометр) */
  centerZero?: boolean;
  /** Колір корпусу цифрового приладу */
  dcolor?: string;
  /** «+» праворуч (щоб провідники не перехрещувалися) */
  reverse?: boolean;
}

const MW = 280, MH = 275, TY = 238;

/** Положення клем приладу: plus — активна клема «+»/межі, minus — «−» */
export function meterPins(x: number, y: number, spec: MeterSpec, oop: boolean, activeId?: string, s = 1): { plus: Pt; minus: Pt } {
  if (spec.reverse) return { plus: [x + 210 * s, y + TY * s], minus: [x + 70 * s, y + TY * s] };
  if (oop) return { plus: [x + 70 * s, y + TY * s], minus: [x + 210 * s, y + TY * s] };
  const minus = spec.terms[spec.terms.length - 1]!;
  const plus = spec.terms.find((t) => t.id === activeId) ?? spec.terms[0]!;
  return { plus: [x + plus.dx * s, y + TY * s], minus: [x + minus.dx * s, y + TY * s] };
}

/**
 * Прилад: стрілочний (звичайна робота) або цифровий (ООП).
 * value — показ у одиницях шкали; overload — стрілка за шкалою / «OL».
 */
export function Meter({ x, y, spec, value, activeId, onTerm, dvalue, s = 1 }: { x: number; y: number; spec: MeterSpec; value: number; activeId?: string; onTerm?: (id: string) => void; dvalue?: string; s?: number }) {
  const oop = useOopLevel() > 0;
  const inner = oop ? <DigitalMeter x={0} y={0} spec={spec} value={value} dvalue={dvalue} /> : <AnalogMeter x={0} y={0} spec={spec} value={value} activeId={activeId} onTerm={onTerm} />;
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{inner}</g>;
}

export function AnalogMeter({ x: X, y: Y, spec, value, activeId, onTerm }: { x: number; y: number; spec: MeterSpec; value: number; activeId?: string; onTerm?: (id: string) => void }) {
  const cx = X + 140, cy = Y + 170, R = 128;
  const A0 = -48, A1 = 48;
  const pol = (ang: number, r: number): Pt => {
    const t = ((ang - 90) * Math.PI) / 180;
    return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
  };
  const n = spec.labels.length - 1;
  const ticks = n * 10;
  const lo = spec.centerZero ? -spec.max : 0;
  const frac = Math.max(-0.04, Math.min(1.04, (value - lo) / (spec.max - lo)));
  const ang = A0 + (A1 - A0) * frac;
  const [m1, m2] = [pol(A0, R - 34), pol(A1, R - 34)];
  return (
    <g>
      <text x={X + 140} y={Y - 10} fontSize="15" fontWeight="700" textAnchor="middle" fill="#374151">{spec.title}</text>
      <rect x={X} y={Y} width={MW} height={MH} rx="18" fill="url(#el-case)" filter="url(#el-sh)" />
      <rect x={X + 18} y={Y + 16} width="244" height="170" rx="8" fill="url(#el-face)" stroke="#111" strokeWidth="2" />
      <path d={`M${m1[0]},${m1[1]} A${R - 34},${R - 34} 0 0 1 ${m2[0]},${m2[1]}`} fill="none" stroke="#cbd5e1" strokeWidth="7" />
      <path d={`M${m1[0]},${m1[1]} A${R - 34},${R - 34} 0 0 1 ${m2[0]},${m2[1]}`} fill="none" stroke="#f8fafc" strokeWidth="2" />
      {Array.from({ length: ticks + 1 }, (_, i) => {
        const a = A0 + ((A1 - A0) * i) / ticks;
        const L = i % 10 === 0 ? 16 : i % 5 === 0 ? 10 : 6;
        const p1 = pol(a, R - 8), p2 = pol(a, R - 8 - L);
        return <line key={i} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke="#111" strokeWidth={i % 10 === 0 ? 1.8 : 1} />;
      })}
      {spec.labels.map((t, i) => {
        const p = pol(A0 + ((A1 - A0) * i) / n, R - 38);
        return <text key={i} x={p[0]} y={p[1] + 5} fontSize="16" fontWeight="700" textAnchor="middle">{t}</text>;
      })}
      <text x={cx} y={cy - 48} fontSize="26" fontWeight="700" textAnchor="middle">{spec.unit}</text>
      <text x={X + 36} y={Y + 176} fontSize="10" fill="#374151">1,5</text>
      <g style={{ transform: `rotate(${ang}deg)`, transformOrigin: `${cx}px ${cy}px`, transition: "transform .6s cubic-bezier(.3,1.4,.5,1)" }}>
        <line x1={cx} y1={cy} x2={cx} y2={cy - R + 4} stroke="#111" strokeWidth="2.2" />
        <line x1={cx} y1={cy} x2={cx} y2={cy - R + 4} stroke="#dc2626" strokeWidth="1" />
      </g>
      <rect x={X + 18} y={Y + 158} width="244" height="28" fill="#2b3442" />
      <circle cx={cx} cy={cy + 2} r="14" fill="#111827" stroke="#4b5563" />
      <rect x={X + 18} y={Y + 16} width="244" height="170" rx="8" fill="url(#el-glass)" pointerEvents="none" />
      <circle cx={cx} cy={Y + 200} r="9" fill="url(#el-knob)" stroke="#000" />
      <line x1={cx - 5} y1={Y + 200} x2={cx + 5} y2={Y + 200} stroke="#d1d5db" strokeWidth="2" />
      <text x={cx} y={Y + 262} fontSize="10" textAnchor="middle" fill="#9ca3af">коректор нуля</text>
      {spec.terms.map((t, i) => {
        const last = i === spec.terms.length - 1;
        const selectable = !last && spec.terms.length > 2 && onTerm && t.id;
        const neg = spec.reverse ? i === 0 : last;
        return (
          <Terminal key={t.dx} at={[X + t.dx, Y + TY]} color={t.color ?? (neg ? "#111827" : "#dc2626")} label={t.label}
            onClick={selectable ? () => onTerm!(t.id!) : undefined} active={!!selectable && t.id === activeId} />
        );
      })}
    </g>
  );
}

export function DigitalMeter({ x: X, y: Y, spec, value, dvalue }: { x: number; y: number; spec: MeterSpec; value: number; dvalue?: string }) {
  const d = spec.decimals ?? 2;
  const shown = dvalue ?? (Math.abs(value) > spec.max * 1.05 ? "OL" : value.toFixed(d).replace(".", ","));
  return (
    <g>
      <text x={X + 140} y={Y - 10} fontSize="15" fontWeight="700" textAnchor="middle" fill="#374151">{spec.title}</text>
      <rect x={X} y={Y} width={MW} height={MH} rx="18" fill={spec.dcolor ?? "#2563eb"} filter="url(#el-sh)" />
      <rect x={X + 14} y={Y + 14} width="252" height="247" rx="12" fill="#1f2937" />
      <text x={X + 140} y={Y + 32} fontSize="11" fontWeight="700" textAnchor="middle" fill="#e5e7eb" letterSpacing="1">ЦИФРОВИЙ · АВТОМАТИЧНА МЕЖА</text>
      <rect x={X + 30} y={Y + 40} width="220" height="120" rx="8" fill="url(#el-lcd)" stroke="#0b0f14" strokeWidth="3" />
      <text x={X + 240} y={Y + 128} fontSize={shown.length > 5 ? 52 : 64} fontFamily="DejaVu Sans Mono, Consolas, monospace" fontWeight="700" textAnchor="end" fill="#1e2a14">{shown}</text>
      <text x={X + 240} y={Y + 152} fontSize="20" fontWeight="700" textAnchor="end" fill="#1e2a14">{spec.dunit}</text>
      <Terminal at={[X + 70, Y + TY]} color={spec.reverse ? "#111827" : "#dc2626"} label={spec.reverse ? "−" : "+"} />
      <Terminal at={[X + 210, Y + TY]} color={spec.reverse ? "#dc2626" : "#111827"} label={spec.reverse ? "+" : "−"} />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/*  Джерело, ключ, реостат                                             */
/* ------------------------------------------------------------------ */

/** Батарея елементів AA в ряд (послідовно). Повертає клеми: minus ліворуч, plus праворуч */
export function batteryPins(x: number, y: number, cells: number) {
  const w = 28 + cells * 142 + 20;
  return { minus: [x + 14, y + 35] as Pt, plus: [x + w - 14, y + 35] as Pt, w };
}
export function Battery({ x, y, cells = 2, title }: { x: number; y: number; cells?: number; title?: string }) {
  const { minus, plus, w } = batteryPins(x, y, cells);
  return (
    <g>
      <rect x={x} y={y} width={w} height="70" rx="10" fill="#1f2937" filter="url(#el-sh)" />
      {Array.from({ length: cells }, (_, i) => {
        const cx = x + 28 + i * 142;
        return (
          <g key={i}>
            <rect x={cx} y={y + 20} width="128" height="30" rx="6" fill="url(#el-batt)" />
            <rect x={cx} y={y + 20} width="34" height="30" rx="6" fill="#f59e0b" />
            <rect x={cx + 128} y={y + 29} width="7" height="12" rx="2" fill="url(#el-steel)" />
            <text x={cx + 12} y={y + 41} fontSize="16" fontWeight="700" fill="#111">−</text>
            <text x={cx + 116} y={y + 41} fontSize="14" fontWeight="700" fill="#e5e7eb">+</text>
            <text x={cx + 76} y={y + 40} fontSize="11" fontWeight="700" fill="#e5e7eb" textAnchor="middle">1,5 V AA</text>
          </g>
        );
      })}
      <Terminal at={minus} color="#111827" />
      <Terminal at={plus} color="#dc2626" />
      <Caption x={x + w / 2} y={y - 12}>{title ?? `Джерело ${String(cells * 1.5).replace(".", ",")} В`}</Caption>
    </g>
  );
}

/** Плоска батарея 4,5 В (3R12): клеми-пластини згори, «−» ліворуч, «+» праворуч */
export const flatBatteryPins = (x: number, y: number) => ({ minus: [x + 40, y + 6] as Pt, plus: [x + 180, y + 6] as Pt });
export function FlatBattery({ x, y, title = "Батарея 4,5 В" }: { x: number; y: number; title?: string }) {
  const { minus, plus } = flatBatteryPins(x, y);
  return (
    <g>
      <rect x={x} y={y + 14} width="220" height="96" rx="8" fill="#1d4ed8" filter="url(#el-sh)" />
      <rect x={x} y={y + 14} width="220" height="30" rx="8" fill="#1e3a8a" />
      <rect x={x + 10} y={y + 60} width="200" height="40" rx="4" fill="#fbbf24" />
      <text x={x + 110} y={y + 87} fontSize="20" fontWeight="700" textAnchor="middle" fill="#1e3a8a">4,5 V</text>
      <path d={`M${minus[0] - 10},${y + 20} h20 v-14 h-20 z`} fill="url(#el-brass)" />
      <path d={`M${plus[0] - 6},${y + 20} h12 v-14 h-12 z`} fill="url(#el-brass)" />
      <text x={minus[0]} y={y + 38} fontSize="14" fontWeight="700" textAnchor="middle" fill="#e5e7eb">−</text>
      <text x={plus[0]} y={y + 38} fontSize="14" fontWeight="700" textAnchor="middle" fill="#e5e7eb">+</text>
      <Terminal at={minus} color="#111827" />
      <Terminal at={plus} color="#dc2626" />
      <Caption x={x + 110} y={y + 134}>{title}</Caption>
    </g>
  );
}

/** Лабораторне джерело постійної напруги: «−» ліворуч, «+» праворуч (клеми згори) */
export const supplyPins = (x: number, y: number) => ({ minus: [x + 50, y + 22] as Pt, plus: [x + 170, y + 22] as Pt });
export function DcSupply({ x, y, volts = "6 В", title = "Джерело постійного струму" }: { x: number; y: number; volts?: string; title?: string }) {
  const { minus, plus } = supplyPins(x, y);
  return (
    <g>
      <rect x={x} y={y} width="220" height="120" rx="10" fill="#e5e7eb" stroke="#6b7280" filter="url(#el-sh)" />
      <rect x={x + 10} y={y + 42} width="200" height="68" rx="6" fill="#374151" />
      <text x={x + 110} y={y + 72} fontSize="13" fontWeight="700" textAnchor="middle" fill="#e5e7eb">ВИПРЯМЛЯЧ</text>
      <text x={x + 110} y={y + 98} fontSize="22" fontWeight="700" textAnchor="middle" fill="#fbbf24">{volts} ⎓</text>
      <circle cx={x + 190} cy={y + 62} r="5" fill="#22c55e" />
      <Terminal at={minus} color="#111827" label="−" ly={-16} dark />
      <Terminal at={plus} color="#dc2626" label="+" ly={-16} dark />
      <Caption x={x + 110} y={y + 144}>{title}</Caption>
    </g>
  );
}

export const keyPins = (x: number, y: number) => ({ a: [x + 12, y + 44] as Pt, b: [x + 138, y + 44] as Pt });
export function Key({ x, y, closed, onToggle, onSet, title = "Ключ" }: { x: number; y: number; closed: boolean; onToggle?: () => void; onSet?: (closed: boolean) => void; title?: string }) {
  const { a, b } = keyPins(x, y);
  const start = useRef<number | null>(null);
  const set = onSet ?? ((c: boolean) => c !== closed && onToggle?.());
  const active = !!(onToggle || onSet);
  // клік — перемикає; перетягування важеля вниз — замикає, вгору — розмикає
  const down = (e: RPE<SVGGElement>) => { start.current = e.clientY; (e.currentTarget as Element).setPointerCapture(e.pointerId); };
  const up = (e: RPE<SVGGElement>) => {
    if (start.current === null) return;
    const dy = e.clientY - start.current;
    start.current = null;
    if (dy > 6) set(true);
    else if (dy < -6) set(false);
    else set(!closed);
  };
  return (
    <g>
      <g onPointerDown={active ? down : undefined} onPointerUp={active ? up : undefined} style={active ? { cursor: "pointer", touchAction: "none", outline: "none" } : undefined}
        role={active ? "switch" : undefined} aria-checked={active ? closed : undefined} aria-label={active ? "Ключ" : undefined}
        tabIndex={active ? 0 : undefined} onKeyDown={active ? (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); set(!closed); } } : undefined}>
        <rect x={x} y={y - 24} width="150" height="80" fill="transparent" />
        <rect x={x} y={y} width="150" height="56" rx="6" fill="url(#el-wood)" filter="url(#el-sh)" />
        <rect x={x + 20} y={y + 18} width="14" height="20" fill="url(#el-brass)" />
        <rect x={x + 116} y={y + 18} width="14" height="20" fill="url(#el-brass)" />
        <g style={{ transform: `rotate(${closed ? 0 : -17}deg)`, transformOrigin: `${x + 27}px ${y + 26}px`, transition: "transform .25s" }}>
          <line x1={x + 27} y1={y + 26} x2={x + 122} y2={y + 26} stroke="url(#el-brass)" strokeWidth="7" strokeLinecap="round" />
          <circle cx={x + 124} cy={y + 24} r="8" fill="#111827" />
        </g>
      </g>
      <Terminal at={a} /><Terminal at={b} />
      <Caption x={x + 75} y={y + 82}>{title}{closed ? " (замкнено)" : ""}</Caption>
    </g>
  );
}

/** Повзунковий реостат. pos — 0…1 (положення повзунка від лівого кінця). Клеми: a — лівий кінець, b — правий, s — повзунок */
export const rheoPins = (x: number, y: number, w = 380) => ({ a: [x + 20, y + 92] as Pt, b: [x + w - 20, y + 92] as Pt, s: [x + 4, y + 4] as Pt });
export function Rheostat({ x, y, w = 380, pos, onPos, title = "Реостат" }: { x: number; y: number; w?: number; pos: number; onPos?: (p: number) => void; title?: string }) {
  const { a, b, s } = rheoPins(x, y, w);
  const x0 = x + 44, x1 = x + w - 44;
  const sx = x0 + (x1 - x0) * pos;
  const drag = useRef(false);
  const svgPos = (e: RPE<SVGElement>) => {
    const el = e.currentTarget as SVGGraphicsElement;
    const svg = el.ownerSVGElement;
    const ctm = el.getScreenCTM();
    if (!svg || !onPos || !ctm) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(ctm.inverse()); // локальні координати (з урахуванням масштабу групи)
    onPos(Math.max(0, Math.min(1, (p.x - x0) / (x1 - x0))));
  };
  const turns = Math.floor((w - 70) / 4.1);
  const handlers = onPos
    ? {
        onPointerDown: (e: RPE<SVGGElement>) => { drag.current = true; (e.currentTarget as Element).setPointerCapture(e.pointerId); svgPos(e); },
        onPointerMove: (e: RPE<SVGGElement>) => { if (drag.current) svgPos(e); },
        onPointerUp: () => { drag.current = false; },
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); onPos(Math.max(0, pos - 0.02)); }
          if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); onPos(Math.min(1, pos + 0.02)); }
        },
        style: { cursor: "ew-resize", touchAction: "none", outline: "none" } as const,
        role: "slider", tabIndex: 0, "aria-label": "Повзунок реостата", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(pos * 100),
      }
    : {};
  // клік у будь-якому місці реостата переносить повзунок туди; повзунок можна й тягти
  return (
    <g>
      <g {...handlers}>
        <rect x={x} y={y - 40} width={w} height="124" fill="transparent" />
        <rect x={x} y={y + 70} width={w} height="14" rx="3" fill="#475569" filter="url(#el-sh)" />
        <rect x={x + 10} y={y - 6} width="20" height="80" rx="3" fill="#64748b" stroke="#334155" />
        <rect x={x + w - 30} y={y - 6} width="20" height="80" rx="3" fill="#64748b" stroke="#334155" />
        <rect x={x + 30} y={y + 22} width={w - 60} height="40" rx="18" fill="url(#el-cer)" stroke="#78716c" />
        {Array.from({ length: turns }, (_, i) => (
          <line key={i} x1={x + 40 + i * 4.1} y1={y + 24} x2={x + 42 + i * 4.1} y2={y + 60} stroke="#b45309" strokeWidth="1.6" opacity=".85" />
        ))}
        <rect x={x + 14} y={y} width={w - 28} height="8" rx="4" fill="url(#el-steel)" />
        <g style={{ transform: `translateX(${sx}px)`, transition: drag.current ? "none" : "transform .2s" }}>
          <rect x={-16} y={y - 14} width="32" height="30" rx="5" fill="#111827" />
          <rect x={-6} y={y + 14} width="12" height="12" fill="url(#el-brass)" />
          <rect x={-10} y={y - 30} width="20" height="18" rx="4" fill="#dc2626" />
        </g>
      </g>
      <Terminal at={a} /><Terminal at={b} /><Terminal at={s} />
      <Caption x={x + w / 2 + 40} y={y - 22}>{title}</Caption>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/*  Панелі з елементами (резистор, лампа, діод, …)                      */
/* ------------------------------------------------------------------ */

export type PartKind = "resistor" | "lamp" | "diode" | "led" | "coil" | "capacitor" | "heater" | "wire" | "cell";
export const panelPins = (x: number, y: number, w = 230) => ({ a: [x + 30, y + 72] as Pt, b: [x + w - 30, y + 72] as Pt });

function Symbol({ kind, x, y }: { kind: PartKind; x: number; y: number }) {
  const S = "#111";
  switch (kind) {
    case "resistor": case "heater": case "wire":
      return <g><line x1={x - 40} y1={y} x2={x - 18} y2={y} stroke={S} strokeWidth="2" /><rect x={x - 18} y={y - 7} width="36" height="14" fill="none" stroke={S} strokeWidth="2" /><line x1={x + 18} y1={y} x2={x + 40} y2={y} stroke={S} strokeWidth="2" /></g>;
    case "lamp":
      return <g><line x1={x - 40} y1={y} x2={x - 11} y2={y} stroke={S} strokeWidth="2" /><circle cx={x} cy={y} r="11" fill="none" stroke={S} strokeWidth="2" /><path d={`M${x - 8},${y - 8} L${x + 8},${y + 8} M${x + 8},${y - 8} L${x - 8},${y + 8}`} stroke={S} strokeWidth="1.6" /><line x1={x + 11} y1={y} x2={x + 40} y2={y} stroke={S} strokeWidth="2" /></g>;
    case "diode": case "led":
      return <g><line x1={x - 40} y1={y} x2={x + 30} y2={y} stroke={S} strokeWidth="2" /><path d={`M${x - 10},${y - 10} L${x + 8},${y} L${x - 10},${y + 10} Z`} fill={S} /><line x1={x + 8} y1={y - 11} x2={x + 8} y2={y + 11} stroke={S} strokeWidth="2.5" />{kind === "led" && <path d={`M${x},${y - 14} l8,-9 m-4,0 h4 v4 M${x + 8},${y - 12} l8,-9 m-4,0 h4 v4`} stroke={S} strokeWidth="1.4" fill="none" />}</g>;
    case "coil":
      return <g><line x1={x - 40} y1={y} x2={x - 24} y2={y} stroke={S} strokeWidth="2" /><path d={`M${x - 24},${y} a6,6 0 0 1 12,0 a6,6 0 0 1 12,0 a6,6 0 0 1 12,0 a6,6 0 0 1 12,0`} fill="none" stroke={S} strokeWidth="2" /><line x1={x + 24} y1={y} x2={x + 40} y2={y} stroke={S} strokeWidth="2" /></g>;
    case "cell":
      return <g><line x1={x - 40} y1={y} x2={x - 4} y2={y} stroke={S} strokeWidth="2" /><line x1={x - 4} y1={y - 7} x2={x - 4} y2={y + 7} stroke={S} strokeWidth="5" /><line x1={x + 4} y1={y - 13} x2={x + 4} y2={y + 13} stroke={S} strokeWidth="2" /><line x1={x + 4} y1={y} x2={x + 40} y2={y} stroke={S} strokeWidth="2" /></g>;
    case "capacitor":
      return <g><line x1={x - 40} y1={y} x2={x - 4} y2={y} stroke={S} strokeWidth="2" /><line x1={x - 4} y1={y - 11} x2={x - 4} y2={y + 11} stroke={S} strokeWidth="2.5" /><line x1={x + 4} y1={y - 11} x2={x + 4} y2={y + 11} stroke={S} strokeWidth="2.5" /><line x1={x + 4} y1={y} x2={x + 40} y2={y} stroke={S} strokeWidth="2" /></g>;
  }
}

function Body({ kind, x, y, glow, burned, bands }: { kind: PartKind; x: number; y: number; glow: number; burned?: boolean; bands?: string[] }) {
  switch (kind) {
    case "resistor":
      return (
        <g>
          <rect x={x - 32} y={y - 10} width="64" height="20" rx="9" fill="#d6c5a1" stroke="#8b7355" />
          {(bands ?? ["#a16207", "#111", "#dc2626", "#d4af37"]).map((c, i) => <rect key={i} x={x - 22 + i * 12 + (i === 3 ? 6 : 0)} y={y - 10} width="5" height="20" fill={c} />)}
        </g>
      );
    case "heater":
      return <g><path d={`M${x - 40},${y} q10,-18 20,0 t20,0 t20,0 t20,0`} fill="none" stroke="url(#el-copper)" strokeWidth="4" /></g>;
    case "wire":
      return <g><path d={`M${x - 45},${y} ${Array.from({ length: 9 }, (_, i) => `L${x - 40 + i * 10},${y + (i % 2 ? -8 : 8)}`).join(" ")} L${x + 45},${y}`} fill="none" stroke="url(#el-copper)" strokeWidth="2.5" /></g>;
    case "lamp":
      return (
        <g>
          {glow > 0.03 && <circle cx={x} cy={y - 8} r={18 + 22 * glow} fill="#fde047" opacity={0.2 + 0.55 * glow} />}
          <circle cx={x} cy={y - 10} r="16" fill={glow > 0.03 ? `rgba(254,240,138,${0.5 + 0.5 * glow})` : "url(#el-bulb)"} stroke="#9ca3af" />
          <path d={`M${x - 5},${y - 4} q5,-12 10,0`} fill="none" stroke={glow > 0.03 ? "#f59e0b" : "#6b7280"} strokeWidth="1.5" />
          <rect x={x - 8} y={y + 4} width="16" height="10" rx="2" fill="url(#el-steel)" />
        </g>
      );
    case "diode":
      return (
        <g>
          <rect x={x - 30} y={y - 11} width="60" height="22" rx="10" fill={burned ? "#57534e" : "url(#el-dio)"} />
          <rect x={x + 13} y={y - 11} width="8" height="22" fill="#d1d5db" />
          <rect x={x - 27} y={y - 9} width="36" height="5" rx="2.5" fill="#fff" opacity=".18" />
          {burned && <text x={x} y={y + 30} fontSize="11" textAnchor="middle" fill="#b91c1c">пробитий</text>}
        </g>
      );
    case "led":
      return (
        <g>
          {glow > 0.03 && !burned && <circle cx={x} cy={y - 6} r={14 + 20 * glow} fill="#ef4444" opacity={0.15 + 0.5 * glow} />}
          <path d={`M${x - 12},${y + 6} v-14 a12,12 0 0 1 24,0 v14 z`} fill={burned ? "#57534e" : glow > 0.03 ? "#ff3b3b" : "#ef4444"} opacity=".95" />
          <rect x={x - 15} y={y + 4} width="30" height="5" fill={burned ? "#44403c" : "#dc2626"} />
          {burned && <text x={x} y={y + 30} fontSize="11" textAnchor="middle" fill="#b91c1c">перегорів</text>}
        </g>
      );
    case "coil":
      return (
        <g>
          <rect x={x - 46} y={y - 18} width="92" height="36" rx="5" fill="#b45309" />
          {Array.from({ length: 22 }, (_, i) => <line key={i} x1={x - 44 + i * 4.2} y1={y - 18} x2={x - 42 + i * 4.2} y2={y + 18} stroke="url(#el-copper)" strokeWidth="2.4" />)}
          <rect x={x - 54} y={y - 22} width="8" height="44" rx="2" fill="#374151" />
          <rect x={x + 46} y={y - 22} width="8" height="44" rx="2" fill="#374151" />
        </g>
      );
    case "cell":
      return (
        <g>
          <rect x={x - 42} y={y - 15} width="80" height="30" rx="6" fill="url(#el-batt)" />
          <rect x={x + 6} y={y - 15} width="32" height="30" rx="6" fill="#f59e0b" />
          <rect x={x - 48} y={y - 6} width="6" height="12" rx="2" fill="url(#el-steel)" />
          <text x={x - 30} y={y + 5} fontSize="13" fontWeight="700" fill="#e5e7eb">+</text>
          <text x={x + 22} y={y + 5} fontSize="14" fontWeight="700" fill="#111" textAnchor="middle">−</text>
        </g>
      );
    case "capacitor":
      return (
        <g>
          <rect x={x - 16} y={y - 26} width="32" height="44" rx="6" fill="#1d4ed8" />
          <rect x={x + 6} y={y - 26} width="6" height="44" fill="#93c5fd" />
          <text x={x - 6} y={y + 2} fontSize="9" fill="#fff" textAnchor="middle" transform={`rotate(-90 ${x - 6} ${y})`}>μF</text>
        </g>
      );
  }
}

/** Елемент на панелі з двома клемами (a — ліва, b — права) */
export function PanelPart({ x, y, kind, title, name, glow = 0, burned, w = 230, leftLabel, rightLabel, bands, flip }: { x: number; y: number; kind: PartKind; title?: string; name?: string; glow?: number; burned?: boolean; w?: number; leftLabel?: string; rightLabel?: string; bands?: string[]; flip?: boolean }) {
  const { a, b } = panelPins(x, y, w);
  const cx = x + w / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height="120" rx="10" fill="#e5e7eb" stroke="#9ca3af" filter="url(#el-sh)" />
      <rect x={x + 8} y={y + 8} width={w - 16} height="104" rx="6" fill="#f8fafc" stroke="#cbd5e1" />
      <g style={{ transform: flip ? "scaleX(-1)" : "none", transformOrigin: `${cx}px ${y + 30}px`, transition: "transform .3s" }}><Symbol kind={kind} x={cx} y={y + 30} /></g>
      {name && <text x={cx} y={y + 104} fontSize="12" fontWeight="700" textAnchor="middle" fill="#374151">{name}</text>}
      <line x1={a[0] + 10} y1={a[1]} x2={b[0] - 10} y2={b[1]} stroke="url(#el-steel)" strokeWidth="3" />
      <g style={{ transform: flip ? "scaleX(-1)" : "none", transformOrigin: `${cx}px ${y + 72}px`, transition: "transform .3s" }}><Body kind={kind} x={cx} y={y + 72} glow={glow} burned={burned} bands={bands} /></g>
      <Terminal at={a} color="#dc2626" label={leftLabel} ly={30} />
      <Terminal at={b} color="#111827" label={rightLabel} ly={30} />
      {title && <Caption x={cx} y={y + 142}>{title}</Caption>}
    </g>
  );
}

/** Перемикач на два положення: c — спільна клема, p1/p2 — положення */
export const switch2Pins = (x: number, y: number) => ({ c: [x + 12, y + 44] as Pt, p1: [x + 150, y + 14] as Pt, p2: [x + 150, y + 74] as Pt });
export function Switch2({ x, y, pos, onSet, title = "Перемикач", l1 = "1", l2 = "2" }: { x: number; y: number; pos: 1 | 2; onSet?: (p: 1 | 2) => void; title?: string; l1?: string; l2?: string }) {
  const { c, p1, p2 } = switch2Pins(x, y);
  const start = useRef<number | null>(null);
  return (
    <g>
      <g style={onSet ? { cursor: "pointer", touchAction: "none", outline: "none" } : undefined} role={onSet ? "switch" : undefined} aria-checked={pos === 2} aria-label={title}
        onPointerDown={(e) => { start.current = e.clientY; (e.currentTarget as Element).setPointerCapture(e.pointerId); }}
        onPointerUp={(e) => { if (start.current === null || !onSet) return; const dy = e.clientY - start.current; start.current = null; onSet(dy > 6 ? 2 : dy < -6 ? 1 : pos === 1 ? 2 : 1); }}>
        <rect x={x} y={y} width="170" height="88" rx="6" fill="url(#el-wood)" filter="url(#el-sh)" />
        <rect x={x + 128} y={y + 6} width="14" height="16" fill="url(#el-brass)" />
        <rect x={x + 128} y={y + 66} width="14" height="16" fill="url(#el-brass)" />
        <g style={{ transform: `rotate(${pos === 1 ? -14 : 14}deg)`, transformOrigin: `${x + 26}px ${y + 44}px`, transition: "transform .25s" }}>
          <line x1={x + 26} y1={y + 44} x2={x + 134} y2={y + 44} stroke="url(#el-brass)" strokeWidth="7" strokeLinecap="round" />
          <circle cx={x + 136} cy={y + 44} r="8" fill="#111827" />
        </g>
        <text x={x + 112} y={y + 18} fontSize="11" fontWeight="700" textAnchor="end" fill="#fff7ed">{l1}</text>
        <text x={x + 112} y={y + 80} fontSize="11" fontWeight="700" textAnchor="end" fill="#fff7ed">{l2}</text>
      </g>
      <Terminal at={c} /><Terminal at={p1} /><Terminal at={p2} />
      <Caption x={x + 85} y={y + 112}>{title}</Caption>
    </g>
  );
}

/** Генератор змінної напруги: клеми згори «~» */
export const acPins = (x: number, y: number) => ({ a: [x + 50, y + 22] as Pt, b: [x + 170, y + 22] as Pt });
export function AcGenerator({ x, y, volts, freq, on, title = "Генератор змінної напруги" }: { x: number; y: number; volts: string; freq: string; on: boolean; title?: string }) {
  const { a, b } = acPins(x, y);
  return (
    <g>
      <rect x={x} y={y} width="220" height="120" rx="10" fill="#e5e7eb" stroke="#6b7280" filter="url(#el-sh)" />
      <rect x={x + 10} y={y + 42} width="200" height="68" rx="6" fill="#1f2937" />
      <rect x={x + 20} y={y + 52} width="110" height="48" rx="4" fill="url(#el-lcd)" />
      <text x={x + 124} y={y + 72} fontSize="15" fontFamily="DejaVu Sans Mono, monospace" fontWeight="700" textAnchor="end" fill="#1e2a14">{freq}</text>
      <text x={x + 124} y={y + 93} fontSize="15" fontFamily="DejaVu Sans Mono, monospace" fontWeight="700" textAnchor="end" fill="#1e2a14">{volts}</text>
      <path d={`M${x + 150},${y + 76} q8,-16 16,0 t16,0`} fill="none" stroke="#fbbf24" strokeWidth="3" />
      <circle cx={x + 190} cy={y + 56} r="5" fill={on ? "#22c55e" : "#4b5563"} />
      <Terminal at={a} color="#111827" label="~" ly={-16} dark />
      <Terminal at={b} color="#dc2626" label="~" ly={-16} dark />
      <Caption x={x + 110} y={y + 144}>{title}</Caption>
    </g>
  );
}

/** Магазин опорів / відомий опір у корпусі (клеми ліворуч і праворуч) */
export const boxPins = (x: number, y: number) => ({ a: [x + 24, y + 60] as Pt, b: [x + 196, y + 60] as Pt });
export function ResistanceBox({ x, y, value, title = "Магазин опорів" }: { x: number; y: number; value: string; title?: string }) {
  const { a, b } = boxPins(x, y);
  return (
    <g>
      <rect x={x} y={y} width="220" height="110" rx="8" fill="url(#el-wood)" filter="url(#el-sh)" />
      <rect x={x + 10} y={y + 10} width="200" height="36" rx="4" fill="#111827" />
      {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={x + 30 + i * 32} cy={y + 28} r="8" fill="url(#el-brass)" stroke="#000" />)}
      <rect x={x + 60} y={y + 76} width="100" height="26" rx="4" fill="#fef3c7" />
      <text x={x + 110} y={y + 95} fontSize="16" fontWeight="700" textAnchor="middle" fill="#111">{value}</text>
      <Terminal at={a} /><Terminal at={b} />
      <Caption x={x + 110} y={y + 132}>{title}</Caption>
    </g>
  );
}

/** Цифровий мультиметр зі щупами: com і v — гнізда (для проводів-щупів) */
export const dmmPins = (x: number, y: number) => ({ com: [x + 152, y + 330] as Pt, v: [x + 200, y + 330] as Pt, ma: [x + 102, y + 330] as Pt });
export function Multimeter({ x, y, display, unit, mode, title = "Мультиметр" }: { x: number; y: number; display: string; unit: string; mode: "V" | "R" | "mA"; title?: string }) {
  const kx = x + 125, ky = y + 222;
  const pos: [string, number, string][] = [["OFF", -120, "off"], ["V⎓ 20", -70, "V"], ["mA 200", -20, "mA"], ["Ω 2k", 40, "R"], ["Ω 200k", 90, "R2"]];
  const ang = pos.find((p) => p[2] === mode)?.[1] ?? 40;
  return (
    <g>
      <text x={x + 125} y={y - 10} fontSize="15" fontWeight="700" textAnchor="middle" fill="#374151">{title}</text>
      <rect x={x} y={y} width="250" height="380" rx="26" fill="#facc15" filter="url(#el-sh)" />
      <rect x={x + 16} y={y + 16} width="218" height="348" rx="16" fill="#1f2937" />
      <rect x={x + 32} y={y + 34} width="186" height="98" rx="6" fill="url(#el-lcd)" stroke="#0b0f14" strokeWidth="3" />
      <text x={x + 200} y={y + 100} fontSize="46" fontFamily="DejaVu Sans Mono, monospace" fontWeight="700" textAnchor="end" fill="#1e2a14">{display}</text>
      <text x={x + 204} y={y + 124} fontSize="13" fontWeight="700" textAnchor="end" fill="#1e2a14">{unit}</text>
      <circle cx={kx} cy={ky} r="62" fill="#111827" stroke="#374151" strokeWidth="2" />
      {pos.map(([t, a]) => {
        const r = ((a - 90) * Math.PI) / 180;
        return <text key={t} x={kx + 84 * Math.cos(r)} y={ky + 84 * Math.sin(r) + 4} fontSize="11" fontWeight="700" textAnchor="middle" fill={a === ang ? "#facc15" : "#e5e7eb"}>{t}</text>;
      })}
      <circle cx={kx} cy={ky} r="44" fill="url(#el-knob)" stroke="#000" strokeWidth="2" />
      <g style={{ transform: `rotate(${ang}deg)`, transformOrigin: `${kx}px ${ky}px`, transition: "transform .3s" }}>
        <rect x={kx - 7} y={ky - 46} width="14" height="92" rx="7" fill="#374151" />
        <line x1={kx} y1={ky} x2={kx} y2={ky - 40} stroke="#f9fafb" strokeWidth="3" strokeLinecap="round" />
      </g>
      {[["10A", x + 52, "#dc2626"], ["mA", x + 102, "#dc2626"], ["COM", x + 152, "#111827"], ["VΩ", x + 200, "#dc2626"]].map(([t, jx, c]) => (
        <g key={t as string}>
          <circle cx={jx as number} cy={y + 330} r="12" fill="#0b0f14" stroke={c as string} strokeWidth="3" />
          <circle cx={jx as number} cy={y + 330} r="5" fill="#4b5563" />
          <text x={jx as number} y={y + 310} fontSize="10" fontWeight="700" textAnchor="middle" fill="#e5e7eb">{t as string}</text>
        </g>
      ))}
    </g>
  );
}

/** Поле для керування моделлю: стандартний набір класів кнопок */
export const ctl = "rounded-lg border-2 border-slate-500 px-3 py-2 text-sm font-medium disabled:opacity-40 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white";
export const fmtd = (x: number, d = 2) => x.toFixed(d).replace(".", ",");
