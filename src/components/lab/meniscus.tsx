import type { CSSProperties } from "react";

/*
 * Меніск води в мензурці / мірному циліндрі (SVG).
 * Вода змочує скло, тому біля стінок піднімається, а поверхня увігнута.
 * Об’єм читають по НИЖНЬОМУ краю меніска, тримаючи око на його рівні.
 * y — нижній край меніска (саме він відповідає показу шкали).
 */

const MENISCUS_STROKE = "#1d4ed8";

/** Стовп води з увігнутим меніском: x — ліва стінка, w — ширина, y — нижній край меніска */
export function WaterColumn({
  x,
  w,
  y,
  bottom,
  d = 6,
  fill = "#7dd3fc",
  opacity = 0.55,
  style,
}: {
  x: number;
  w: number;
  y: number;
  bottom: number;
  d?: number;
  fill?: string;
  opacity?: number;
  style?: CSSProperties;
}) {
  if (bottom - y <= 0) return null;
  const e = Math.min(w * 0.28, 22); // ширина вигину біля стінки
  const top = `M ${x} ${y - d} Q ${x + e * 0.15} ${y} ${x + e} ${y} L ${x + w - e} ${y} Q ${x + w - e * 0.15} ${y} ${x + w} ${y - d}`;
  return (
    <g style={style}>
      <path d={`${top} L ${x + w} ${bottom} L ${x} ${bottom} Z`} fill={fill} opacity={opacity} />
      <path d={top} fill="none" stroke={MENISCUS_STROKE} strokeWidth={1.4} />
    </g>
  );
}

/** Підпис-пояснення біля мензурки */
export function MeniscusHint({ x, y, anchor = "start", size = 12 }: { x: number; y: number; anchor?: "start" | "middle" | "end"; size?: number }) {
  return (
    <text x={x} y={y} fontSize={size} fill="#1d4ed8" textAnchor={anchor} fontFamily="Arial, sans-serif">
      <tspan x={x} dy="0">Об’єм читаємо по нижньому</tspan>
      <tspan x={x} dy={size * 1.2}>краю меніска, око — на його рівні</tspan>
    </text>
  );
}

/**
 * Меніск у лупі: збільшений вигляд біля правої стінки мензурки.
 * cx, cy — центр лупи (cy — нижній край меніска), r — радіус.
 */
export function LoupeMeniscus({ cx, cy, r, fill = "#bae6fd" }: { cx: number; cy: number; r: number; fill?: string }) {
  const wall = cx + r * 0.45; // скло праворуч
  const d = r * 0.42; // висота підйому води біля стінки
  const left = cx - r - 2;
  const surface = `M ${left} ${cy} L ${cx - r * 0.25} ${cy} Q ${wall - r * 0.05} ${cy} ${wall} ${cy - d}`;
  return (
    <g>
      <path d={`${surface} L ${wall} ${cy + r + 2} L ${left} ${cy + r + 2} Z`} fill={fill} />
      <path d={surface} fill="none" stroke={MENISCUS_STROKE} strokeWidth={2.5} />
      <line x1={wall} x2={wall} y1={cy - r - 2} y2={cy + r + 2} stroke="#64748b" strokeWidth={3} />
      <path d={`M ${cx - r * 0.75} ${cy - 16} l 0 12 m -5 -6 l 5 6 l 5 -6`} stroke="#dc2626" strokeWidth={2} fill="none" />
    </g>
  );
}
