import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Camera,
  Copy,
  Eye,
  EyeOff,
  Pencil,
  Puzzle,
  RotateCcw,
  RotateCw,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { ImageCanvas, useLabField } from "./lab-form";

/* ================================================================== */
/*  Конструктор схеми з готових блоків (замість вільного малювання)    */
/*                                                                    */
/*    <BlockBuilder                                                    */
/*      id="scheme"                                                    */
/*      label="Складіть схему установки"                               */
/*      blocks={["table","stand","ramp","ball"]}                       */
/*      labels={["жолоб","кулька","шлях l"]}                           */
/*      ghost={SCHEME_GHOST}          // зразок-підказка (необов'язково)*/
/*    />                                                               */
/*                                                                    */
/*  Учень натискає блок у наборі → блок з'являється на полотні; його   */
/*  можна перетягнути, повернути, збільшити, скопіювати, видалити.     */
/*  Друга вкладка — «Додати фото» (ImageCanvas). Схема зберігається у  */
/*  полі форми (JSON) і потрапляє в PDF, як і графік.                  */
/* ================================================================== */

const W = 600;
const H = 340;

type Item = {
  id: string;
  /** Ключ блока з BLOCKS, "text" (підпис) або "stroke" (лінія олівцем) */
  t: string;
  x: number;
  y: number;
  /** Кут повороту, градуси */
  r: number;
  /** Масштаб */
  s: number;
  text?: string;
  pts?: [number, number][];
};

export type GhostItem = Omit<Item, "id">;

type BlockDef = {
  label: string;
  /** Положення, у яке блок потрапляє за замовчуванням */
  at: { x: number; y: number; r?: number; s?: number };
  /** Розмір області захоплення (для перетягування й рамки виділення) */
  w: number;
  h: number;
  draw: () => ReactNode;
};

const STROKE = "#1f2937";

/** Клітинки 20×20 одним контуром (візерунок <pattern> у знімку PDF малюється не повністю) */
const GRID_PATH = [
  ...Array.from({ length: W / 20 + 1 }, (_, i) => `M${i * 20} 0V${H}`),
  ...Array.from(
    { length: Math.floor(H / 20) + 1 },
    (_, i) => `M0 ${i * 20}H${W}`,
  ),
].join("");

export const BLOCKS: Record<string, BlockDef> = {
  table: {
    label: "Стіл",
    at: { x: 300, y: 285 },
    w: 440,
    h: 60,
    draw: () => (
      <>
        <rect
          x={-220}
          y={-8}
          width={440}
          height={14}
          rx={3}
          fill="#b08a5a"
          stroke={STROKE}
          strokeWidth={2}
        />
        <rect
          x={-200}
          y={6}
          width={12}
          height={46}
          fill="#b08a5a"
          stroke={STROKE}
          strokeWidth={2}
        />
        <rect
          x={188}
          y={6}
          width={12}
          height={46}
          fill="#b08a5a"
          stroke={STROKE}
          strokeWidth={2}
        />
      </>
    ),
  },
  stand: {
    label: "Штатив",
    at: { x: 130, y: 215 },
    w: 70,
    h: 150,
    draw: () => (
      <>
        <rect
          x={-32}
          y={60}
          width={64}
          height={9}
          rx={2}
          fill="#6b7280"
          stroke={STROKE}
          strokeWidth={2}
        />
        <rect
          x={-4}
          y={-70}
          width={8}
          height={132}
          fill="#9ca3af"
          stroke={STROKE}
          strokeWidth={2}
        />
        <rect
          x={-6}
          y={-48}
          width={34}
          height={9}
          rx={2}
          fill="#4b5563"
          stroke={STROKE}
          strokeWidth={2}
        />
      </>
    ),
  },
  ramp: {
    label: "Жолоб",
    at: { x: 270, y: 195, r: 12 },
    w: 280,
    h: 26,
    draw: () => (
      <>
        <rect
          x={-140}
          y={-8}
          width={280}
          height={16}
          rx={4}
          fill="#c9954f"
          stroke={STROKE}
          strokeWidth={2}
        />
        <rect x={-136} y={-3} width={272} height={5} rx={2} fill="#8a5d22" />
      </>
    ),
  },
  ball: {
    label: "Кулька",
    at: { x: 175, y: 160 },
    w: 30,
    h: 30,
    draw: () => (
      <>
        <circle r={11} fill="#2563eb" stroke={STROKE} strokeWidth={2} />
        <circle cx={-4} cy={-4} r={3} fill="#bfdbfe" />
      </>
    ),
  },
  cylinder: {
    label: "Циліндр",
    at: { x: 395, y: 232 },
    w: 30,
    h: 46,
    draw: () => (
      <>
        <rect
          x={-9}
          y={-18}
          width={18}
          height={36}
          fill="#9ca3af"
          stroke={STROKE}
          strokeWidth={2}
        />
        <ellipse
          cy={-18}
          rx={9}
          ry={4}
          fill="#d1d5db"
          stroke={STROKE}
          strokeWidth={2}
        />
      </>
    ),
  },
  stopwatch: {
    label: "Секундомір",
    at: { x: 490, y: 235 },
    w: 44,
    h: 54,
    draw: () => (
      <>
        <rect
          x={-4}
          y={-27}
          width={8}
          height={7}
          fill="#6b7280"
          stroke={STROKE}
          strokeWidth={1.5}
        />
        <circle r={18} fill="#ffffff" stroke={STROKE} strokeWidth={2.5} />
        <line
          x1={0}
          y1={0}
          x2={0}
          y2={-12}
          stroke="#dc2626"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <line
          x1={0}
          y1={0}
          x2={8}
          y2={4}
          stroke={STROKE}
          strokeWidth={2}
          strokeLinecap="round"
        />
        <circle r={2} fill={STROKE} />
      </>
    ),
  },
  tape: {
    label: "Стрічка",
    at: { x: 300, y: 250 },
    w: 240,
    h: 22,
    draw: () => (
      <>
        <rect
          x={-120}
          y={-9}
          width={240}
          height={18}
          rx={2}
          fill="#fde68a"
          stroke={STROKE}
          strokeWidth={2}
        />
        {Array.from({ length: 25 }, (_, i) => (
          <line
            key={i}
            x1={-120 + i * 10}
            y1={9}
            x2={-120 + i * 10}
            y2={i % 5 === 0 ? -1 : 3}
            stroke={STROKE}
            strokeWidth={1.2}
          />
        ))}
      </>
    ),
  },
  mark: {
    label: "Позначка",
    at: { x: 150, y: 182 },
    w: 24,
    h: 24,
    draw: () => (
      <>
        <line
          x1={-9}
          y1={-9}
          x2={9}
          y2={9}
          stroke="#dc2626"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <line
          x1={9}
          y1={-9}
          x2={-9}
          y2={9}
          stroke="#dc2626"
          strokeWidth={4}
          strokeLinecap="round"
        />
      </>
    ),
  },
  arrow: {
    label: "Шлях l",
    at: { x: 270, y: 150, r: 12 },
    w: 260,
    h: 22,
    draw: () => (
      <>
        <line
          x1={-125}
          y1={0}
          x2={125}
          y2={0}
          stroke="#dc2626"
          strokeWidth={3}
        />
        <polygon points="125,0 110,-7 110,7" fill="#dc2626" />
        <polygon points="-125,0 -110,-7 -110,7" fill="#dc2626" />
      </>
    ),
  },
  box: {
    label: "Предмет",
    at: { x: 197, y: 156, r: 12 },
    w: 40,
    h: 34,
    draw: () => (
      <>
        <rect
          x={-17}
          y={-14}
          width={34}
          height={28}
          rx={3}
          fill="#f59e0b"
          stroke={STROKE}
          strokeWidth={2}
        />
        <line x1={-17} y1={-14} x2={17} y2={14} stroke={STROKE} strokeWidth={1.5} />
        <line x1={17} y1={-14} x2={-17} y2={14} stroke={STROKE} strokeWidth={1.5} />
      </>
    ),
  },
  angle: {
    label: "Кут α",
    at: { x: 437, y: 229 },
    w: 130,
    h: 50,
    draw: () => (
      <>
        {/* вершина кута — (0, 0): горизонталь (пунктир), нахилена лінія й дуга α */}
        <line x1={-120} y1={0} x2={0} y2={0} stroke="#6b7280" strokeWidth={2.5} strokeDasharray="7 5" />
        <line x1={0} y1={0} x2={-117} y2={-25} stroke={STROKE} strokeWidth={1.5} strokeDasharray="3 3" />
        <path d="M -80 0 A 80 80 0 0 1 -78.3 -16.6" fill="none" stroke="#dc2626" strokeWidth={3} />
        <text x={-100} y={22} fontSize={20} fontWeight={700} fontStyle="italic" fill="#dc2626" fontFamily="serif">
          α
        </text>
        <line x1={-92} y1={14} x2={-82} y2={3} stroke="#dc2626" strokeWidth={1.5} />
      </>
    ),
  },
  phone: {
    label: "Смартфон",
    at: { x: 500, y: 232 },
    w: 34,
    h: 56,
    draw: () => (
      <>
        <rect
          x={-14}
          y={-26}
          width={28}
          height={52}
          rx={5}
          fill="#374151"
          stroke={STROKE}
          strokeWidth={2}
        />
        <rect x={-11} y={-21} width={22} height={38} rx={2} fill="#ffffff" />
        <circle cy={-4} r={8} fill="#ffffff" stroke={STROKE} strokeWidth={1.5} />
        <line x1={0} y1={-4} x2={0} y2={-9} stroke="#dc2626" strokeWidth={1.8} strokeLinecap="round" />
        <line x1={0} y1={-4} x2={4} y2={-2} stroke={STROKE} strokeWidth={1.5} strokeLinecap="round" />
        <circle cy={21} r={1.8} fill="#9ca3af" />
      </>
    ),
  },
  cord: {
    label: "Гумовий шнур",
    at: { x: 152, y: 218 },
    w: 28,
    h: 90,
    draw: () => (
      <>
        <path d="M 0 -42 C -5 -20, 5 15, 0 40" fill="none" stroke="#7c2d12" strokeWidth={5} strokeLinecap="round" />
        <circle cy={-42} r={5} fill="#431407" />
        <circle cy={40} r={5} fill="#431407" />
      </>
    ),
  },
  spring: {
    label: "Пружина",
    at: { x: 152, y: 218 },
    w: 28,
    h: 90,
    draw: () => (
      <>
        <path
          d="M 0 -42 L 0 -36 L 9 -31 L -9 -23 L 9 -15 L -9 -7 L 9 1 L -9 9 L 9 17 L -9 25 L 0 30 L 0 38"
          fill="none"
          stroke="#4b5563"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <circle cy={41} r={3.5} fill="none" stroke="#4b5563" strokeWidth={2} />
      </>
    ),
  },
  body: {
    label: "Тіло на нитці",
    at: { x: 152, y: 290 },
    w: 36,
    h: 56,
    draw: () => (
      <>
        <line x1={0} y1={-22} x2={0} y2={-8} stroke={STROKE} strokeWidth={1.8} />
        <rect
          x={-14}
          y={-8}
          width={28}
          height={28}
          rx={8}
          fill="#c2410c"
          stroke={STROKE}
          strokeWidth={2}
        />
        <ellipse cx={-5} cy={0} rx={4} ry={2.5} fill="#fdba74" />
      </>
    ),
  },
  beaker: {
    label: "Циліндр з водою",
    at: { x: 300, y: 238 },
    w: 64,
    h: 126,
    draw: () => (
      <>
        <rect x={-24} y={-8} width={48} height={66} fill="#bae6fd" opacity={0.85} />
        <line x1={-24} y1={-8} x2={24} y2={-8} stroke="#0284c7" strokeWidth={2} />
        <path
          d="M -26 -60 L -26 60 L 26 60 L 26 -60"
          fill="none"
          stroke={STROKE}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        {Array.from({ length: 9 }, (_, i) => (
          <line
            key={i}
            x1={26}
            y1={-48 + i * 12}
            x2={i % 2 === 0 ? 17 : 21}
            y2={-48 + i * 12}
            stroke={STROKE}
            strokeWidth={1.5}
          />
        ))}
      </>
    ),
  },
  /* ---- блоки для ООП-бланків робіт № 2–8 і експериментальної № 1 (7 клас) ---- */
  balance: {
    label: "Терези",
    at: { x: 300, y: 228 },
    w: 220,
    h: 110,
    draw: () => (
      <>
        <rect x={-50} y={44} width={100} height={10} rx={3} fill="#9ca3af" stroke={STROKE} strokeWidth={2} />
        <line x1={0} y1={44} x2={0} y2={-40} stroke={STROKE} strokeWidth={4} />
        <polygon points="-6,-40 6,-40 0,-50" fill={STROKE} />
        <line x1={-90} y1={-40} x2={90} y2={-40} stroke={STROKE} strokeWidth={4} strokeLinecap="round" />
        <line x1={0} y1={-46} x2={0} y2={-20} stroke="#dc2626" strokeWidth={2} />
        <line x1={-90} y1={-40} x2={-105} y2={0} stroke={STROKE} strokeWidth={1.5} />
        <line x1={-90} y1={-40} x2={-75} y2={0} stroke={STROKE} strokeWidth={1.5} />
        <line x1={90} y1={-40} x2={75} y2={0} stroke={STROKE} strokeWidth={1.5} />
        <line x1={90} y1={-40} x2={105} y2={0} stroke={STROKE} strokeWidth={1.5} />
        <path d="M -110 0 Q -90 14 -70 0 Z" fill="#d1d5db" stroke={STROKE} strokeWidth={2} />
        <path d="M 70 0 Q 90 14 110 0 Z" fill="#d1d5db" stroke={STROKE} strokeWidth={2} />
      </>
    ),
  },
  weight: {
    label: "Гиря",
    at: { x: 390, y: 214 },
    w: 30,
    h: 34,
    draw: () => (
      <>
        <rect x={-4} y={-15} width={8} height={7} rx={2} fill="#b45309" stroke={STROKE} strokeWidth={1.5} />
        <path d="M -12 -8 L 12 -8 L 14 14 L -14 14 Z" fill="#d97706" stroke={STROKE} strokeWidth={2} strokeLinejoin="round" />
      </>
    ),
  },
  glass: {
    label: "Склянка",
    at: { x: 210, y: 210 },
    w: 44,
    h: 56,
    draw: () => (
      <>
        <path d="M -18 -2 L 18 -2 L 15 24 L -15 24 Z" fill="#bae6fd" opacity={0.85} />
        <path d="M -20 -26 L -16 26 L 16 26 L 20 -26" fill="none" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      </>
    ),
  },
  dynamometer: {
    label: "Динамометр",
    at: { x: 420, y: 200, r: 90 },
    w: 30,
    h: 120,
    draw: () => (
      <>
        <circle cy={-60} r={6} fill="none" stroke={STROKE} strokeWidth={2} />
        <rect x={-12} y={-54} width={24} height={92} rx={4} fill="#e0f2fe" stroke={STROKE} strokeWidth={2} />
        {Array.from({ length: 8 }, (_, i) => (
          <line key={i} x1={-12} y1={-44 + i * 10} x2={i % 2 ? -5 : -2} y2={-44 + i * 10} stroke={STROKE} strokeWidth={1.3} />
        ))}
        <line x1={4} y1={-48} x2={4} y2={30} stroke="#4b5563" strokeWidth={1.5} />
        <rect x={-6} y={8} width={14} height={4} fill="#dc2626" />
        <line x1={0} y1={38} x2={0} y2={50} stroke={STROKE} strokeWidth={2} />
        <path d="M 0 50 q 7 0 7 7 q 0 6 -6 6" fill="none" stroke={STROKE} strokeWidth={2} />
      </>
    ),
  },
  ruler: {
    label: "Лінійка",
    at: { x: 300, y: 300 },
    w: 240,
    h: 26,
    draw: () => (
      <>
        <rect x={-115} y={-10} width={230} height={20} rx={2} fill="#fde68a" stroke={STROKE} strokeWidth={2} />
        {Array.from({ length: 23 }, (_, i) => (
          <line key={i} x1={-110 + i * 10} y1={-10} x2={-110 + i * 10} y2={i % 5 === 0 ? 0 : -4} stroke={STROKE} strokeWidth={1.2} />
        ))}
      </>
    ),
  },
  circle: {
    label: "Коло на аркуші",
    at: { x: 300, y: 250 },
    w: 220,
    h: 80,
    draw: () => (
      <>
        <polygon points="-110,30 70,30 110,-30 -70,-30" fill="#ffffff" stroke={STROKE} strokeWidth={2} />
        <ellipse cx={0} cy={0} rx={70} ry={20} fill="none" stroke="#2563eb" strokeWidth={2.5} />
        <circle r={3} fill="#2563eb" />
        <line x1={0} y1={0} x2={70} y2={0} stroke="#2563eb" strokeWidth={1.5} strokeDasharray="4 3" />
        <text x={30} y={-5} fontSize={14} fontWeight={700} fontStyle="italic" fill="#2563eb" fontFamily="serif">R</text>
      </>
    ),
  },
  thread: {
    label: "Нитка з кулькою",
    at: { x: 175, y: 205 },
    w: 40,
    h: 130,
    draw: () => (
      <>
        <line x1={0} y1={-60} x2={0} y2={50} stroke={STROKE} strokeWidth={1.6} />
        <circle cy={-60} r={3} fill={STROKE} />
        <circle cy={58} r={9} fill="#2563eb" stroke={STROKE} strokeWidth={2} />
        <ellipse cx={-3} cy={55} rx={3} ry={2} fill="#93c5fd" />
      </>
    ),
  },
  hand: {
    label: "Рука",
    at: { x: 300, y: 90 },
    w: 50,
    h: 50,
    draw: () => (
      <>
        <path d="M -16 -20 L -16 6 Q -16 20 0 20 Q 16 20 16 6 L 16 -8 M -16 -10 L -16 -22 M -8 -12 L -8 -24 M 0 -12 L 0 -25 M 8 -12 L 8 -22" fill="#fcd9b6" stroke={STROKE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  beads: {
    label: "Малі тіла в ряд",
    at: { x: 300, y: 280 },
    w: 210,
    h: 24,
    draw: () => (
      <>
        {Array.from({ length: 10 }, (_, i) => (
          <circle key={i} cx={-90 + i * 20} r={9.5} fill="#a3e635" stroke={STROKE} strokeWidth={1.5} />
        ))}
      </>
    ),
  },
  board: {
    label: "Дошка",
    at: { x: 300, y: 270 },
    w: 420,
    h: 22,
    draw: () => (
      <rect x={-205} y={-8} width={410} height={16} rx={2} fill="#d6a76c" stroke={STROKE} strokeWidth={2} />
    ),
  },
  /* ---- 8 клас: важіль, калориметр, електричні кола ---- */
  lever: {
    label: "Важіль",
    at: { x: 300, y: 150 },
    w: 420,
    h: 30,
    draw: () => (
      <>
        <rect x={-205} y={-7} width={410} height={14} rx={4} fill="#e2e8f0" stroke={STROKE} strokeWidth={2} />
        {Array.from({ length: 21 }, (_, i) => (
          <circle key={i} cx={-200 + i * 20} cy={0} r={2.6} fill={STROKE} />
        ))}
        <circle r={6} fill="#dc2626" />
      </>
    ),
  },
  calorimeter: {
    label: "Калориметр",
    at: { x: 300, y: 230 },
    w: 110,
    h: 120,
    draw: () => (
      <>
        <rect x={-52} y={-56} width={104} height={112} rx={6} fill="#e2e8f0" stroke={STROKE} strokeWidth={2} />
        <rect x={-40} y={-46} width={80} height={96} fill="#f8fafc" stroke="#64748b" strokeWidth={1.5} />
        <rect x={-39} y={-10} width={78} height={59} fill="#bae6fd" />
      </>
    ),
  },
  thermometer: {
    label: "Термометр",
    at: { x: 330, y: 190 },
    w: 24,
    h: 150,
    draw: () => (
      <>
        <rect x={-5} y={-70} width={10} height={130} rx={5} fill="#ffffff" stroke={STROKE} strokeWidth={1.5} />
        <rect x={-2} y={-10} width={4} height={70} fill="#dc2626" />
        <circle cy={64} r={8} fill="#dc2626" stroke={STROKE} strokeWidth={1.5} />
      </>
    ),
  },
  battery: {
    label: "Джерело струму",
    at: { x: 80, y: 170, r: 90 },
    w: 50,
    h: 40,
    draw: () => (
      <>
        <line x1={-22} y1={0} x2={-4} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <line x1={4} y1={0} x2={22} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <line x1={-4} y1={-16} x2={-4} y2={16} stroke={STROKE} strokeWidth={2.5} />
        <line x1={4} y1={-8} x2={4} y2={8} stroke={STROKE} strokeWidth={5} />
      </>
    ),
  },
  key: {
    label: "Ключ",
    at: { x: 170, y: 80 },
    w: 60,
    h: 30,
    draw: () => (
      <>
        <line x1={-28} y1={0} x2={-14} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <line x1={14} y1={0} x2={28} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <circle cx={-14} r={3} fill={STROKE} />
        <circle cx={14} r={3} fill={STROKE} />
        <line x1={-14} y1={0} x2={12} y2={-14} stroke={STROKE} strokeWidth={2.5} />
      </>
    ),
  },
  resistor: {
    label: "Резистор",
    at: { x: 380, y: 80 },
    w: 80,
    h: 26,
    draw: () => (
      <>
        <line x1={-38} y1={0} x2={-24} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <line x1={24} y1={0} x2={38} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <rect x={-24} y={-9} width={48} height={18} fill="#ffffff" stroke={STROKE} strokeWidth={2.5} />
      </>
    ),
  },
  rheostat: {
    label: "Реостат",
    at: { x: 520, y: 170, r: 90 },
    w: 80,
    h: 44,
    draw: () => (
      <>
        <line x1={-38} y1={0} x2={-24} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <line x1={24} y1={0} x2={38} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <rect x={-24} y={-9} width={48} height={18} fill="#ffffff" stroke={STROKE} strokeWidth={2.5} />
        <path d="M -26 18 L 26 -18 M 26 -18 l -10 1 M 26 -18 l -2 9" fill="none" stroke={STROKE} strokeWidth={2} />
      </>
    ),
  },
  lamp: {
    label: "Лампа",
    at: { x: 380, y: 80 },
    w: 70,
    h: 34,
    draw: () => (
      <>
        <line x1={-32} y1={0} x2={-15} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <line x1={15} y1={0} x2={32} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <circle r={15} fill="#fef9c3" stroke={STROKE} strokeWidth={2.5} />
        <path d="M -10.6 -10.6 L 10.6 10.6 M 10.6 -10.6 L -10.6 10.6" stroke={STROKE} strokeWidth={2} />
      </>
    ),
  },
  ammeter: {
    label: "Амперметр",
    at: { x: 260, y: 80 },
    w: 70,
    h: 36,
    draw: () => (
      <>
        <line x1={-32} y1={0} x2={-16} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <line x1={16} y1={0} x2={32} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <circle r={16} fill="#dbeafe" stroke={STROKE} strokeWidth={2.5} />
        <text y={6} fontSize={17} fontWeight={700} textAnchor="middle" fontFamily="Arial, sans-serif" fill={STROKE}>A</text>
      </>
    ),
  },
  voltmeter: {
    label: "Вольтметр",
    at: { x: 380, y: 30 },
    w: 70,
    h: 36,
    draw: () => (
      <>
        <line x1={-32} y1={0} x2={-16} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <line x1={16} y1={0} x2={32} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <circle r={16} fill="#dcfce7" stroke={STROKE} strokeWidth={2.5} />
        <text y={6} fontSize={17} fontWeight={700} textAnchor="middle" fontFamily="Arial, sans-serif" fill={STROKE}>V</text>
      </>
    ),
  },
  wire: {
    label: "Провід",
    at: { x: 300, y: 260 },
    w: 120,
    h: 14,
    draw: () => <line x1={-60} y1={0} x2={60} y2={0} stroke={STROKE} strokeWidth={2.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />,
  },
  /* ---- 9–11 класи: електрика, магнетизм, оптика, молекулярна фізика ---- */
  diode: {
    label: "Діод",
    at: { x: 380, y: 80 },
    w: 80,
    h: 30,
    draw: () => (
      <>
        <line x1={-38} y1={0} x2={38} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <polygon points="-12,-12 -12,12 10,0" fill="#ffffff" stroke={STROKE} strokeWidth={2.5} />
        <line x1={12} y1={-13} x2={12} y2={13} stroke={STROKE} strokeWidth={3} />
      </>
    ),
  },
  coil: {
    label: "Котушка",
    at: { x: 300, y: 200 },
    w: 110,
    h: 50,
    draw: () => (
      <>
        <rect x={-50} y={-20} width={100} height={40} rx={6} fill="#fde68a" stroke={STROKE} strokeWidth={2} />
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1={-42 + i * 10.5} y1={-20} x2={-37 + i * 10.5} y2={20} stroke="#b45309" strokeWidth={2} />
        ))}
      </>
    ),
  },
  magnet: {
    label: "Магніт",
    at: { x: 150, y: 200 },
    w: 110,
    h: 30,
    draw: () => (
      <>
        <rect x={-50} y={-12} width={50} height={24} fill="#dc2626" stroke={STROKE} strokeWidth={2} />
        <rect x={0} y={-12} width={50} height={24} fill="#2563eb" stroke={STROKE} strokeWidth={2} />
        <text x={-25} y={6} fontSize={15} fontWeight={700} textAnchor="middle" fill="#fff" fontFamily="Arial, sans-serif">N</text>
        <text x={25} y={6} fontSize={15} fontWeight={700} textAnchor="middle" fill="#fff" fontFamily="Arial, sans-serif">S</text>
      </>
    ),
  },
  galvanometer: {
    label: "Гальванометр",
    at: { x: 450, y: 200 },
    w: 70,
    h: 36,
    draw: () => (
      <>
        <line x1={-32} y1={0} x2={-16} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <line x1={16} y1={0} x2={32} y2={0} stroke={STROKE} strokeWidth={2.5} />
        <circle r={16} fill="#fef3c7" stroke={STROKE} strokeWidth={2.5} />
        <text y={6} fontSize={17} fontWeight={700} textAnchor="middle" fontFamily="Arial, sans-serif" fill={STROKE}>G</text>
      </>
    ),
  },
  mirror: {
    label: "Дзеркало",
    at: { x: 300, y: 230 },
    w: 160,
    h: 20,
    draw: () => (
      <>
        <rect x={-75} y={-4} width={150} height={8} fill="#cbd5e1" stroke={STROKE} strokeWidth={2} />
        {Array.from({ length: 10 }, (_, i) => (
          <line key={i} x1={-70 + i * 15} y1={4} x2={-78 + i * 15} y2={12} stroke={STROKE} strokeWidth={1.5} />
        ))}
      </>
    ),
  },
  laser: {
    label: "Джерело світла",
    at: { x: 120, y: 120 },
    w: 80,
    h: 30,
    draw: () => (
      <>
        <rect x={-36} y={-10} width={50} height={20} rx={4} fill="#475569" stroke={STROKE} strokeWidth={2} />
        <line x1={14} y1={0} x2={40} y2={0} stroke="#dc2626" strokeWidth={3} />
      </>
    ),
  },
  glassblock: {
    label: "Скляна пластинка",
    at: { x: 300, y: 220 },
    w: 160,
    h: 70,
    draw: () => <rect x={-75} y={-30} width={150} height={60} rx={3} fill="#e0f2fe" fillOpacity={0.8} stroke="#0369a1" strokeWidth={2.5} />,
  },
  lens: {
    label: "Лінза",
    at: { x: 300, y: 200 },
    w: 34,
    h: 130,
    draw: () => <path d="M 0 -60 Q 22 0 0 60 Q -22 0 0 -60 Z" fill="#bae6fd" fillOpacity={0.8} stroke="#0369a1" strokeWidth={2.5} />,
  },
  screen: {
    label: "Екран",
    at: { x: 480, y: 200 },
    w: 20,
    h: 140,
    draw: () => <rect x={-6} y={-65} width={12} height={130} fill="#f8fafc" stroke={STROKE} strokeWidth={2} />,
  },
  candle: {
    label: "Свічка",
    at: { x: 120, y: 215 },
    w: 30,
    h: 90,
    draw: () => (
      <>
        <rect x={-8} y={-20} width={16} height={60} fill="#fef3c7" stroke={STROKE} strokeWidth={2} />
        <path d="M 0 -42 Q 9 -30 0 -22 Q -9 -30 0 -42 Z" fill="#f59e0b" />
      </>
    ),
  },
  protractor: {
    label: "Транспортир",
    at: { x: 300, y: 240 },
    w: 170,
    h: 90,
    draw: () => (
      <>
        <path d="M -80 0 A 80 80 0 0 1 80 0 Z" fill="#fef9c3" fillOpacity={0.8} stroke={STROKE} strokeWidth={2} />
        {Array.from({ length: 19 }, (_, i) => {
          const a = (Math.PI * i) / 18;
          return <line key={i} x1={-Math.cos(a) * 80} y1={-Math.sin(a) * 80} x2={-Math.cos(a) * 70} y2={-Math.sin(a) * 70} stroke={STROKE} strokeWidth={1.2} />;
        })}
      </>
    ),
  },
  electrode: {
    label: "Електрод",
    at: { x: 270, y: 210 },
    w: 20,
    h: 100,
    draw: () => <rect x={-5} y={-45} width={10} height={90} fill="#b45309" stroke={STROKE} strokeWidth={1.5} />,
  },
  grating: {
    label: "Дифракційна ґратка",
    at: { x: 300, y: 200 },
    w: 24,
    h: 120,
    draw: () => (
      <>
        <rect x={-6} y={-55} width={12} height={110} fill="#e2e8f0" stroke={STROKE} strokeWidth={2} />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1={-6} y1={-50 + i * 9} x2={6} y2={-50 + i * 9} stroke={STROKE} strokeWidth={1} />
        ))}
      </>
    ),
  },
  coin: {
    label: "Монети",
    at: { x: 300, y: 230 },
    w: 90,
    h: 50,
    draw: () => (
      <>
        {[[-25, 0], [0, -8], [25, 2], [-10, 14], [15, 16]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={11} fill="#fbbf24" stroke={STROKE} strokeWidth={1.5} />
        ))}
      </>
    ),
  },
  tracks: {
    label: "Фото треків",
    at: { x: 300, y: 180 },
    w: 160,
    h: 120,
    draw: () => (
      <>
        <rect x={-75} y={-55} width={150} height={110} fill="#1f2937" stroke={STROKE} strokeWidth={2} />
        <path d="M -60 40 Q 0 -10 60 -45" fill="none" stroke="#f8fafc" strokeWidth={2} />
        <path d="M -60 40 Q -10 20 30 50" fill="none" stroke="#f8fafc" strokeWidth={1.5} />
      </>
    ),
  },
  syringe: {
    label: "Шприц",
    at: { x: 300, y: 150 },
    w: 40,
    h: 150,
    draw: () => (
      <>
        <rect x={-12} y={-55} width={24} height={100} fill="#e0f2fe" stroke={STROKE} strokeWidth={2} />
        <rect x={-18} y={-62} width={36} height={7} fill="#94a3b8" />
        <rect x={-3} y={45} width={6} height={18} fill="#cbd5e1" stroke={STROKE} />
      </>
    ),
  },
  tube: {
    label: "Скляна трубка",
    at: { x: 300, y: 180 },
    w: 24,
    h: 170,
    draw: () => <path d="M -8 80 V -72 Q 0 -82 8 -72 V 80" fill="#f8fafc" stroke={STROKE} strokeWidth={2} />,
  },
};

export const BLOCK_ORDER = [
  "table",
  "stand",
  "ramp",
  "ball",
  "cylinder",
  "stopwatch",
  "tape",
  "mark",
  "arrow",
  "box",
  "angle",
  "phone",
  "spring",
  "cord",
  "body",
  "beaker",
  "balance",
  "weight",
  "glass",
  "dynamometer",
  "ruler",
  "circle",
  "thread",
  "hand",
  "beads",
  "board",
  "lever",
  "calorimeter",
  "thermometer",
  "battery",
  "key",
  "resistor",
  "rheostat",
  "lamp",
  "ammeter",
  "voltmeter",
  "wire",
  "diode",
  "coil",
  "magnet",
  "galvanometer",
  "mirror",
  "laser",
  "glassblock",
  "lens",
  "screen",
  "candle",
  "protractor",
  "electrode",
  "grating",
  "coin",
  "tracks",
  "syringe",
  "tube",
] as const;

function itemBox(it: Item): { w: number; h: number } {
  if (it.t === "text")
    return { w: Math.max(40, (it.text?.length ?? 4) * 9.5), h: 26 };
  if (it.t === "stroke") return { w: 0, h: 0 };
  const b = BLOCKS[it.t];
  return b ? { w: b.w, h: b.h } : { w: 40, h: 40 };
}

function Glyph({ it }: { it: Item }) {
  if (it.t === "text") {
    return (
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={17}
        fontWeight={700}
        fontFamily="Manrope, system-ui, sans-serif"
        fill="#111827"
        stroke="#ffffff"
        strokeWidth={4}
        paintOrder="stroke"
      >
        {it.text}
      </text>
    );
  }
  const def = BLOCKS[it.t];
  return def ? <>{def.draw()}</> : null;
}

const uid = () =>
  `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const tf = (it: Pick<Item, "x" | "y" | "r" | "s">) =>
  `translate(${it.x} ${it.y}) rotate(${it.r}) scale(${it.s})`;

type Tab = "build" | "photo";

export function BlockBuilder({
  id,
  label = "Складіть схему з блоків",
  photoLabel = "Фото схеми або установки",
  blocks = [...BLOCK_ORDER],
  blockNames,
  labels = [],
  ghost,
  ghostDefault = false,
  pencil = false,
  customText = false,
}: {
  /** Унікальний id поля, де зберігається схема */
  id: string;
  label?: string;
  photoLabel?: string;
  /** Які блоки є в наборі (ключі BLOCKS) */
  blocks?: string[];
  /** Назви блоків у наборі замість стандартних (напр. ramp → «Площина») */
  blockNames?: Record<string, string>;
  /** Готові підписи, які можна поставити на схему одним дотиком */
  labels?: string[];
  /** Зразок-підказка: напівпрозорі блоки, які видно лише на екрані (не в PDF) */
  ghost?: GhostItem[];
  ghostDefault?: boolean;
  /** Дозволити малювати лінії олівцем (рівень 3) */
  pencil?: boolean;
  /** Дозволити свій текст підпису (рівень 3) */
  customText?: boolean;
}) {
  const [raw, setRaw] = useLabField(id);
  const items: Item[] = useMemo(() => {
    try {
      const v = JSON.parse(raw) as Item[];
      if (Array.isArray(v)) return v;
    } catch {
      /* порожнє поле */
    }
    return [];
  }, [raw]);

  const [tab, setTab] = useState<Tab>("build");
  const [selected, setSelected] = useState<string | null>(null);
  const [history, setHistory] = useState<Item[][]>([]);
  const [showGhost, setShowGhost] = useState(ghostDefault);
  const [penOn, setPenOn] = useState(false);
  const [custom, setCustom] = useState("");
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<
    | { id: string; dx: number; dy: number }
    | { pen: true; pts: [number, number][] }
    | null
  >(null);
  const [draft, setDraft] = useState<[number, number][] | null>(null);

  const save = useCallback(
    (next: Item[]) => setRaw(JSON.stringify(next)),
    [setRaw],
  );
  const commit = useCallback(
    (next: Item[]) => {
      setHistory((h) => [...h.slice(-40), items]);
      save(next);
    },
    [items, save],
  );
  const undo = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory((h) => h.slice(0, -1));
    save(prev);
    setSelected(null);
  };

  const add = (t: string, text?: string) => {
    const def = BLOCKS[t];
    const n = items.filter((i) => i.t === t).length;
    const base =
      t === "text"
        ? { x: 300, y: 60, r: 0, s: 1 }
        : { x: def.at.x, y: def.at.y, r: def.at.r ?? 0, s: def.at.s ?? 1 };
    const it: Item = {
      id: uid(),
      t,
      x: clamp(base.x + (n % 4) * 14, 20, W - 20),
      y: clamp(base.y + (n % 4) * 14, 20, H - 20),
      r: base.r,
      s: base.s,
      ...(text ? { text } : {}),
    };
    commit([...items, it]);
    setSelected(it.id);
    setPenOn(false);
  };
  const addLabel = (text: string) => {
    const n = items.filter((i) => i.t === "text").length;
    const it: Item = {
      id: uid(),
      t: "text",
      x: 110 + (n % 5) * 95,
      y: 40 + Math.floor(n / 5) * 30,
      r: 0,
      s: 1,
      text,
    };
    commit([...items, it]);
    setSelected(it.id);
    setPenOn(false);
  };

  const sel = items.find((i) => i.id === selected) ?? null;
  const patchSel = (p: Partial<Item>) =>
    sel && commit(items.map((i) => (i.id === sel.id ? { ...i, ...p } : i)));
  const remove = () => {
    if (!sel) return;
    commit(items.filter((i) => i.id !== sel.id));
    setSelected(null);
  };
  const duplicate = () => {
    if (!sel) return;
    const it = {
      ...sel,
      id: uid(),
      x: clamp(sel.x + 18, 10, W - 10),
      y: clamp(sel.y + 18, 10, H - 10),
    };
    commit([...items, it]);
    setSelected(it.id);
  };

  /* ---------- перетягування ---------- */
  const toSvg = (e: React.PointerEvent): [number, number] => {
    const r = svgRef.current!.getBoundingClientRect();
    return [
      ((e.clientX - r.left) / r.width) * W,
      ((e.clientY - r.top) / r.height) * H,
    ];
  };

  const onItemDown = (e: React.PointerEvent, it: Item) => {
    if (penOn) return;
    e.stopPropagation();
    setSelected(it.id);
    const [px, py] = toSvg(e);
    svgRef.current!.setPointerCapture(e.pointerId);
    setHistory((h) => [...h.slice(-40), items]);
    drag.current = { id: it.id, dx: it.x - px, dy: it.y - py };
  };
  const onSvgDown = (e: React.PointerEvent) => {
    if (penOn) {
      svgRef.current!.setPointerCapture(e.pointerId);
      const p = toSvg(e);
      drag.current = { pen: true, pts: [p] };
      setDraft([p]);
    } else {
      setSelected(null);
    }
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const [px, py] = toSvg(e);
    if ("pen" in d) {
      const last = d.pts[d.pts.length - 1];
      if (Math.hypot(last[0] - px, last[1] - py) > 3) {
        d.pts.push([px, py]);
        setDraft([...d.pts]);
      }
      return;
    }
    save(
      items.map((i) =>
        i.id === d.id
          ? { ...i, x: clamp(px + d.dx, 0, W), y: clamp(py + d.dy, 0, H) }
          : i,
      ),
    );
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d && "pen" in d && d.pts.length > 2) {
      const it: Item = {
        id: uid(),
        t: "stroke",
        x: 0,
        y: 0,
        r: 0,
        s: 1,
        pts: d.pts.map(([x, y]) => [Math.round(x), Math.round(y)]),
      };
      commit([...items, it]);
    }
    setDraft(null);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (!sel) return;
    const step = e.shiftKey ? 15 : 5;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    if (moves[e.key]) {
      e.preventDefault();
      const [dx, dy] = moves[e.key];
      save(
        items.map((i) =>
          i.id === sel.id
            ? { ...i, x: clamp(i.x + dx, 0, W), y: clamp(i.y + dy, 0, H) }
            : i,
        ),
      );
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      remove();
    }
  };

  const btn =
    "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground transition hover:bg-muted disabled:opacity-40";
  const tabBtn = (t: Tab, icon: ReactNode, text: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === t}
      onClick={() => setTab(t)}
      className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2.5 text-base font-semibold transition ${
        tab === t
          ? "border-accent bg-accent/10"
          : "border-border bg-card hover:bg-muted"
      }`}
    >
      {icon}
      {text}
    </button>
  );

  return (
    <div className="space-y-3" data-docx="photo" data-docx-label={label}>
      <div
        data-html2canvas-ignore
        className="flex flex-wrap gap-2"
        role="tablist"
      >
        {tabBtn("build", <Puzzle className="size-5" />, "Скласти з блоків")}
        {tabBtn("photo", <Camera className="size-5" />, "Додати фото")}
      </div>
      <p data-html2canvas-ignore className="text-sm text-muted-foreground">
        Можна скласти схему з блоків, додати фото або зробити і те, й інше.
        У PDF потраплять обидва, якщо вони є.
      </p>

      <div
        data-scheme-panel="build"
        data-scheme-empty={items.length ? undefined : ""}
        className={tab === "build" ? "space-y-3" : "hidden"}
      >
        <p data-pdf-keep-next className="text-sm font-semibold text-foreground">{label}</p>

        <div
          data-html2canvas-ignore
          className="space-y-2 rounded-2xl border border-border bg-surface p-3"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Блоки (торкніться, щоб додати)
          </p>
          <div className="flex flex-wrap gap-2">
            {blocks.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => add(b)}
                className="flex flex-col items-center gap-1 rounded-xl border-2 border-border bg-card px-2 pb-1.5 pt-1 text-sm font-medium transition hover:border-accent"
              >
                <svg
                  viewBox="-60 -40 120 80"
                  width={72}
                  height={48}
                  aria-hidden
                >
                  <g
                    transform={`scale(${Math.min(1, 100 / Math.max(BLOCKS[b].w, 1), 60 / Math.max(BLOCKS[b].h, 1))}) rotate(${BLOCKS[b].at.r ?? 0})`}
                  >
                    {BLOCKS[b].draw()}
                  </g>
                </svg>
                {blockNames?.[b] ?? BLOCKS[b].label}
              </button>
            ))}
          </div>
          {labels.length > 0 && (
            <>
              <p className="pt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Підписи
              </p>
              <div className="flex flex-wrap gap-2">
                {labels.map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => addLabel(l)}
                    className="rounded-full border-2 border-border bg-card px-4 py-1.5 text-base font-medium transition hover:border-accent"
                  >
                    {l}
                  </button>
                ))}
              </div>
            </>
          )}
          {customText && (
            <form
              className="flex gap-2 pt-1"
              onSubmit={(e) => {
                e.preventDefault();
                if (custom.trim()) {
                  addLabel(custom.trim().slice(0, 24));
                  setCustom("");
                }
              }}
            >
              <input
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                maxLength={24}
                placeholder="Свій підпис"
                aria-label="Свій підпис"
                className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-base"
              />
              <button type="submit" className={btn}>
                Додати
              </button>
            </form>
          )}
        </div>

        <div
          data-html2canvas-ignore
          className="flex flex-wrap items-center gap-2"
          role="toolbar"
          aria-label="Дії з вибраним блоком"
        >
          <button
            type="button"
            className={btn}
            disabled={!sel || sel.t === "stroke"}
            onClick={() => patchSel({ r: (sel!.r - 15) % 360 })}
            aria-label="Повернути проти годинникової"
          >
            <RotateCcw className="size-4" /> Повернути
          </button>
          <button
            type="button"
            className={btn}
            disabled={!sel || sel.t === "stroke"}
            onClick={() => patchSel({ r: (sel!.r + 15) % 360 })}
            aria-label="Повернути за годинниковою"
          >
            <RotateCw className="size-4" />
          </button>
          <button
            type="button"
            className={btn}
            disabled={!sel || sel.t === "stroke"}
            onClick={() =>
              patchSel({ s: Math.min(2.5, +(sel!.s * 1.15).toFixed(3)) })
            }
            aria-label="Збільшити"
          >
            <ZoomIn className="size-4" />
          </button>
          <button
            type="button"
            className={btn}
            disabled={!sel || sel.t === "stroke"}
            onClick={() =>
              patchSel({ s: Math.max(0.4, +(sel!.s / 1.15).toFixed(3)) })
            }
            aria-label="Зменшити"
          >
            <ZoomOut className="size-4" />
          </button>
          <button
            type="button"
            className={btn}
            disabled={!sel || sel.t === "stroke"}
            onClick={duplicate}
          >
            <Copy className="size-4" /> Копія
          </button>
          <button
            type="button"
            className={`${btn} text-destructive`}
            disabled={!sel}
            onClick={remove}
          >
            <Trash2 className="size-4" /> Видалити
          </button>
          <span className="mx-1 hidden h-6 w-px bg-border sm:block" />
          <button
            type="button"
            className={btn}
            disabled={!history.length}
            onClick={undo}
          >
            <Undo2 className="size-4" /> Скасувати
          </button>
          {pencil && (
            <button
              type="button"
              className={`${btn} ${penOn ? "border-accent bg-accent/10" : ""}`}
              aria-pressed={penOn}
              onClick={() => setPenOn((v) => !v)}
            >
              <Pencil className="size-4" /> Олівець
            </button>
          )}
          {ghost && (
            <button
              type="button"
              className={btn}
              aria-pressed={showGhost}
              onClick={() => setShowGhost((v) => !v)}
            >
              {showGhost ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}{" "}
              Зразок
            </button>
          )}
          <button
            type="button"
            className={btn}
            disabled={!items.length}
            onClick={() => {
              commit([]);
              setSelected(null);
            }}
          >
            Очистити
          </button>
        </div>

        <div
          tabIndex={0}
          onKeyDown={onKey}
          className="pdf-keep relative overflow-hidden rounded-2xl border border-border bg-white outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Полотно схеми. Стрілками можна пересувати вибраний блок, Delete — видалити."
        >
          <svg
            ref={svgRef}
            data-pdf-svg
            viewBox={`0 0 ${W} ${H}`}
            width="100%"
            style={{
              aspectRatio: `${W} / ${H}`,
              touchAction: "none",
              display: "block",
            }}
            onPointerDown={onSvgDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            role="img"
            aria-label="Схема установки з блоків"
          >
            <rect width={W} height={H} fill="#ffffff" />
            <path d={GRID_PATH} fill="none" stroke="#dbeafe" strokeWidth={1} />
            {items.map((it) =>
              it.t === "stroke" && it.pts ? (
                <polyline
                  key={it.id}
                  points={it.pts.map((p) => p.join(",")).join(" ")}
                  fill="none"
                  stroke="#047857"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  onPointerDown={(e) => {
                    if (penOn) return;
                    e.stopPropagation();
                    setSelected(it.id);
                  }}
                />
              ) : (
                <g
                  key={it.id}
                  transform={tf(it)}
                  onPointerDown={(e) => onItemDown(e, it)}
                  style={{ cursor: penOn ? "crosshair" : "grab" }}
                >
                  <Glyph it={it} />
                  {/* невидима область захоплення — зручно влучати пальцем */}
                  <rect
                    x={-itemBox(it).w / 2 - 6}
                    y={-itemBox(it).h / 2 - 6}
                    width={itemBox(it).w + 12}
                    height={itemBox(it).h + 12}
                    fill="transparent"
                  />
                </g>
              ),
            )}
            {draft && (
              <polyline
                points={draft.map((p) => p.join(",")).join(" ")}
                fill="none"
                stroke="#047857"
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>

          {/* Шар підказок: лише на екрані, у PDF прибирається (.pdf-hide) */}
          <svg
            viewBox={`0 0 ${W} ${H}`}
            width="100%"
            style={{ aspectRatio: `${W} / ${H}` }}
            className="pdf-hide pointer-events-none absolute inset-0"
            aria-hidden
          >
            {showGhost &&
              ghost?.map((g, i) => (
                <g
                  key={i}
                  transform={tf(g)}
                  opacity={0.28}
                  style={{ filter: "grayscale(0.4)" }}
                >
                  <Glyph it={{ ...g, id: `g${i}` }} />
                </g>
              ))}
            {sel && sel.t !== "stroke" && (
              <g transform={tf(sel)}>
                <rect
                  x={-itemBox(sel).w / 2 - 5}
                  y={-itemBox(sel).h / 2 - 5}
                  width={itemBox(sel).w + 10}
                  height={itemBox(sel).h + 10}
                  rx={6}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            )}
            {!items.length && (
              <text
                x={W / 2}
                y={H / 2}
                textAnchor="middle"
                fontSize={18}
                fill="#6b7280"
              >
                Торкніться блока в наборі, щоб додати його сюди
              </text>
            )}
          </svg>
        </div>
      </div>

      <div
        data-scheme-panel="photo"
        className={tab === "photo" ? "block" : "hidden"}
      >
        <ImageCanvas
          label={photoLabel}
          height={260}
          minHeight={200}
          maxImages={2}
        />
      </div>
    </div>
  );
}
