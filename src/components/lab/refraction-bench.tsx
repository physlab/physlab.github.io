"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

/**
 * Virtual set-up for the lab "Дослідження заломлення світла" (top view of a sheet of paper).
 *
 * A lamp with a slit screen sends a narrow beam at the point O in the middle of the flat face
 * of a glass half-cylinder. The beam refracts at the flat face and goes along a radius of the
 * half-cylinder, so it leaves the curved surface without bending. The lamp slides along an
 * arc when dragged (this changes the angle of incidence α). As in the real experiment the
 * student can:
 *  – mark the points A (incident beam), O and B (beam that left the glass) with a pencil;
 *  – remove the glass (the beams disappear, the pencil lines AO and OB and the outline stay);
 *  – draw the perpendicular to the flat face at O;
 *  – put a protractor on the sheet and read the angles α and γ.
 *
 * The refractive index of the glass (≈ 1.45…1.65) and the angle of incidence are random and
 * hidden: the student determines n = sin α / sin γ from the measured angles.
 */

const VB = { w: 700, h: 560 };
const O = { x: 350, y: 270 };
const LAMP_R = 250; // distance from O to the lamp
const MARK_R = 215; // distance from O to the pencil marks
const PROT_R = 190; // radius of the protractor
const GLASS_R = 120; // radius of the half-cylinder
const MIN_I = 5;
const MAX_I = 80;

type Pt = { x: number; y: number };

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
const round2 = (x: number) => Math.round(x * 100) / 100;

/** Signed angle of incidence i: i > 0 — the lamp is to the left of the normal. */
const normalizeI = (i: number) => (i < 0 ? -1 : 1) * clamp(Math.abs(i), MIN_I, MAX_I);
const randomI = () => (Math.random() < 0.5 ? -1 : 1) * Math.round((15 + Math.random() * 55) * 10) / 10;
const randomN = () => round2(1.45 + Math.random() * 0.2);

/** Angle of refraction γ (degrees) for the angle of incidence |i| and index n. */
const refractionAngle = (i: number, n: number) => deg(Math.asin(Math.sin(rad(Math.abs(i))) / n));

const lampPos = (i: number): Pt => ({
  x: O.x - LAMP_R * Math.sin(rad(i)),
  y: O.y - LAMP_R * Math.cos(rad(i)),
});
const incidentPoint = (i: number, r: number): Pt => ({
  x: O.x - r * Math.sin(rad(i)),
  y: O.y - r * Math.cos(rad(i)),
});
/** Point of the refracted beam (it goes down, on the other side of the normal). */
const refractedPoint = (i: number, n: number, r: number): Pt => {
  const g = refractionAngle(i, n);
  const s = i < 0 ? -1 : 1;
  return { x: O.x + s * r * Math.sin(rad(g)), y: O.y + r * Math.cos(rad(g)) };
};
const reflectedPoint = (i: number, r: number): Pt => ({
  x: O.x + r * Math.sin(rad(i)),
  y: O.y - r * Math.cos(rad(i)),
});

/** Dragging inside an <svg> (the window listens for the pointer while an item is held). */
function useSvgDrag(svgRef: { current: SVGSVGElement | null }, onMove: (p: Pt) => void) {
  const [dragging, setDragging] = useState(false);
  const moveRef = useRef(onMove);
  moveRef.current = onMove;

  const toSvg = (clientX: number, clientY: number): Pt => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const r = svg.getBoundingClientRect();
    return { x: ((clientX - r.left) / r.width) * VB.w, y: ((clientY - r.top) / r.height) * VB.h };
  };

  const start = (e: ReactPointerEvent<SVGElement>) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    setDragging(true);
  };

  useEffect(() => {
    if (!dragging) return;
    const move = (e: PointerEvent) => moveRef.current(toSvg(e.clientX, e.clientY));
    const up = () => setDragging(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging]);

  return { dragging, start };
}

/** Round protractor lying on the sheet: base along the flat face, 90° marks = the normal. */
function Protractor() {
  const ticks = Array.from({ length: 181 }, (_, d) => d);
  const at = (d: number, r: number, lower: boolean): Pt => ({
    x: O.x + r * Math.cos(rad(d)),
    y: O.y + (lower ? 1 : -1) * r * Math.sin(rad(d)),
  });
  return (
    <g pointerEvents="none">
      <circle cx={O.x} cy={O.y} r={PROT_R} fill="rgba(186,222,245,0.22)" stroke="#64748b" strokeWidth={1.4} />
      <line x1={O.x - PROT_R} x2={O.x + PROT_R} y1={O.y} y2={O.y} stroke="#64748b" strokeWidth={1} />
      {[false, true].map((lower) => (
        <g key={String(lower)}>
          {ticks.map((d) => {
            const major = d % 10 === 0;
            const mid = d % 5 === 0;
            const len = major ? 16 : mid ? 11 : 6;
            const a = at(d, PROT_R, lower);
            const b = at(d, PROT_R - len, lower);
            return (
              <line
                key={d}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={d === 90 ? "#dc2626" : "#334155"}
                strokeWidth={major ? 1.2 : 0.7}
              />
            );
          })}
          {ticks
            .filter((d) => d % 10 === 0 && d > 0 && d < 180)
            .map((d) => {
              const p1 = at(d, PROT_R - 27, lower);
              const p2 = at(d, PROT_R - 43, lower);
              return (
                <g key={d}>
                  <text x={p1.x} y={p1.y + 3} textAnchor="middle" fontSize={9} fill="#1e293b">
                    {d}
                  </text>
                  <text x={p2.x} y={p2.y + 3} textAnchor="middle" fontSize={9} fill="#2563eb">
                    {180 - d}
                  </text>
                </g>
              );
            })}
        </g>
      ))}
      <line x1={O.x - 9} x2={O.x + 9} y1={O.y} y2={O.y} stroke="#1e293b" strokeWidth={1} />
      <line x1={O.x} x2={O.x} y1={O.y - 9} y2={O.y + 9} stroke="#1e293b" strokeWidth={1} />
    </g>
  );
}

function Lamp() {
  return (
    <g>
      {/* drawn pointing "down" (+y); the front of the slit is the origin */}
      <rect x={-18} y={-64} width={36} height={52} fill="#4b5563" stroke="#1f2937" rx={4} />
      <circle cx={0} cy={-46} r={7} fill="#fde047" stroke="#a16207" />
      <rect x={-26} y={-12} width={52} height={12} fill="#f3f4f6" stroke="#6b7280" />
      <rect x={-1.6} y={-12} width={3.2} height={12} fill="#f59e0b" />
      <title>Лампочка зі щілиною: перетягніть, щоб змінити кут падіння</title>
      <rect x={-30} y={-68} width={60} height={72} fill="transparent" />
    </g>
  );
}

export function RefractionBench() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [i, setI] = useState(35); // deterministic first render, random after mount
  const [n, setN] = useState(1.5);
  const [glassOn, setGlassOn] = useState(true);
  const [protractor, setProtractor] = useState(true);
  const [normal, setNormal] = useState(false);
  const [marks, setMarks] = useState<{ A: Pt; B: Pt } | null>(null);

  useEffect(() => {
    setI(randomI());
    setN(randomN());
  }, []);

  const { dragging, start } = useSvgDrag(svgRef, (p) => {
    const dx = O.x - p.x; // > 0 — the lamp is to the left
    const dy = Math.max(O.y - p.y, 20);
    setI(normalizeI(deg(Math.atan2(dx, dy))));
  });

  const L = lampPos(i);
  const Bend = refractedPoint(i, n, 235);
  const Rend = reflectedPoint(i, 235);
  const glassPath = `M${O.x - GLASS_R},${O.y} A${GLASS_R},${GLASS_R} 0 0 0 ${O.x + GLASS_R},${O.y} Z`;

  return (
    <div className="my-4 rounded-lg border p-3" style={{ background: "rgba(0,0,0,0.02)" }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VB.w} ${VB.h}`}
        className="w-full select-none"
        style={{ touchAction: "none", cursor: dragging ? "grabbing" : undefined }}
        role="img"
        aria-label="Вигляд зверху: лампочка зі щілиною, скляний напівциліндр, аркуш паперу й транспортир"
      >
        {/* table and sheet */}
        <rect x={0} y={0} width={VB.w} height={VB.h} fill="#e5e7eb" />
        <rect x={20} y={8} width={660} height={544} fill="#ffffff" stroke="#9ca3af" />

        {/* pencil outline of the half-cylinder (stays after the glass is removed) */}
        <path d={glassPath} fill="none" stroke="#6b7280" strokeWidth={1} strokeDasharray="6 4" />
        <line x1={60} x2={640} y1={O.y} y2={O.y} stroke="#6b7280" strokeWidth={1} strokeDasharray="6 4" />
        <text x={64} y={O.y - 8} fontSize={11} fill="#6b7280">
          лінія вздовж плоскої грані
        </text>

        {/* glass */}
        {glassOn && (
          <path d={glassPath} fill="rgba(147,197,253,0.38)" stroke="#2563eb" strokeWidth={1.6} />
        )}

        {/* protractor */}
        {protractor && <Protractor />}

        {/* normal */}
        {normal && (
          <line x1={O.x} x2={O.x} y1={30} y2={VB.h - 40} stroke="#111827" strokeWidth={1} strokeDasharray="7 4" />
        )}

        {/* light beams */}
        {glassOn && (
          <g pointerEvents="none">
            {/* weak reflected beam */}
            <polyline points={`${O.x},${O.y} ${Rend.x},${Rend.y}`} fill="none" stroke="#f59e0b" strokeOpacity={0.3} strokeWidth={2} />
            {/* incident and refracted beams */}
            <polyline points={`${L.x},${L.y} ${O.x},${O.y} ${Bend.x},${Bend.y}`} fill="none" stroke="#f59e0b" strokeOpacity={0.28} strokeWidth={9} strokeLinejoin="round" />
            <polyline points={`${L.x},${L.y} ${O.x},${O.y} ${Bend.x},${Bend.y}`} fill="none" stroke="#f59e0b" strokeWidth={2.4} strokeLinejoin="round" />
          </g>
        )}

        {/* pencil marks */}
        {marks && (
          <g pointerEvents="none">
            {!glassOn && (
              <>
                <line x1={marks.A.x} y1={marks.A.y} x2={O.x} y2={O.y} stroke="#374151" strokeWidth={1.3} />
                <line x1={O.x} y1={O.y} x2={marks.B.x} y2={marks.B.y} stroke="#374151" strokeWidth={1.3} />
              </>
            )}
            {([
              ["A", marks.A, -14, -6],
              ["B", marks.B, 8, 14],
              ["O", O, 8, -8],
            ] as Array<[string, Pt, number, number]>).map(([name, p, dx, dy]) => (
              <g key={name}>
                <circle cx={p.x} cy={p.y} r={3.5} fill="#111827" />
                <text x={p.x + dx} y={p.y + dy} fontSize={15} fontStyle="italic" fill="#111827">
                  {name}
                </text>
              </g>
            ))}
          </g>
        )}

        {/* lamp */}
        <g
          transform={`translate(${L.x},${L.y}) rotate(${-i})`}
          style={{ cursor: dragging ? "grabbing" : "grab", touchAction: "none" }}
          onPointerDown={start}
        >
          <Lamp />
        </g>
      </svg>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        <button
          type="button"
          className="rounded border px-3 py-1"
          disabled={!glassOn}
          onClick={() =>
            setMarks(marks ? null : { A: incidentPoint(i, MARK_R), B: refractedPoint(i, n, MARK_R) })
          }
        >
          {marks ? "Стерти точки A, O, B" : "Позначити точки A, O, B"}
        </button>
        <button type="button" className="rounded border px-3 py-1" onClick={() => setGlassOn((v) => !v)}>
          {glassOn ? "Прибрати напівциліндр" : "Поставити напівциліндр"}
        </button>
        <button type="button" className="rounded border px-3 py-1" onClick={() => setNormal((v) => !v)}>
          {normal ? "Стерти перпендикуляр" : "Побудувати перпендикуляр у точці O"}
        </button>
        <button type="button" className="rounded border px-3 py-1" onClick={() => setProtractor((v) => !v)}>
          {protractor ? "Прибрати транспортир" : "Покласти транспортир"}
        </button>
        <button
          type="button"
          className="rounded border px-3 py-1"
          onClick={() => {
            setMarks(null);
            setGlassOn(true);
            setI(randomI());
          }}
        >
          Новий дослід
        </button>
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        Перетягніть лампочку: вона рухається по дузі, спрямовуючи вузький пучок світла в точку O — середину
        плоскої грані скляного напівциліндра. На плоскій грані пучок заломлюється, а до круглої поверхні
        йде вздовж радіуса, тому виходить у повітря без заломлення. Слабкий пучок угорі — відбитий.
        Транспортир лежить центром у точці O; червона позначка 90° — перпендикуляр до плоскої грані.
        Кути падіння й заломлення — це кути між променями та цим перпендикуляром (зверху й знизу від
        межі поділу). Читайте покази на шкалі там, де промінь перетинає дугу транспортира (ціна
        поділки — 1°).
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Щоб виміряти кути так, як у реальному досліді: позначте точки A, O, B, приберіть напівциліндр —
        на аркуші залишаться лише проведені олівцем промені AO та OB — і виміряйте кути транспортиром.
        Кут падіння й показник заломлення скла в кожному досліді випадкові й наперед невідомі.
      </p>
    </div>
  );
}
