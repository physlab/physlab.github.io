import { useEffect, useRef, useState } from "react";
import { useOopLevel } from "../oop-context";
import {
  Bench, Cable, Caption, DcSupply, FlatBattery, Key, Meter, Multimeter, PanelPart, ResistanceBox, Switch2, Terminal, Wire,
  boxPins, ctl, dmmPins, flatBatteryPins, fmtd, keyPins, meterPins, panelPins, supplyPins, switch2Pins, type MeterSpec, type Pt,
} from "../elec/parts";
import { Pick, Slider, StopwatchPanel, useStopwatch } from "./kit";

/* Моделі НУШ 11 класу з реалістичними приладами: конденсатор, місток Уітстона, «чорна скринька» */

const V2 = (max: number, title = "Вольтметр"): MeterSpec => ({
  title, unit: "V", dunit: "В", max, decimals: 2, dcolor: "#16a34a",
  labels: Array.from({ length: max / (max > 10 ? 5 : max > 5 ? 2 : 1) + 1 }, (_, i) => String(i * (max > 10 ? 5 : max > 5 ? 2 : 1))),
  terms: [{ dx: 70, label: "+" }, { dx: 210, label: "−" }],
});

/* ---------------- конденсатор: розряджання через резистор ---------------- */

const CAPS = { c1: 47, c2: 100 };
export function CapacitorBench() {
  const R = 100e3;
  const [which, setWhich] = useState<"c1" | "c2" | "par" | "ser">("c1");
  const [pos, setPos] = useState<1 | 2>(1); // 1 — заряджання, 2 — розряджання
  const [t0, setT0] = useState(0);
  const [, force] = useState(0);
  const sw = useStopwatch();
  const raf = useRef(0);
  const c1 = CAPS.c1 * 1.06, c2 = CAPS.c2 * 0.95;
  const C = (which === "c1" ? c1 : which === "c2" ? c2 : which === "par" ? c1 + c2 : (c1 * c2) / (c1 + c2)) * 1e-6;
  const U0 = 9.0;
  useEffect(() => {
    if (pos !== 2) return;
    const tick = () => { force((x) => x + 1); raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [pos]);
  const t = pos === 2 ? (performance.now() - t0) / 1000 : 0;
  const U = pos === 2 ? U0 * Math.exp(-t / (R * C * 0.985)) : U0;
  const set = (p: 1 | 2) => { if (p === 2 && pos === 1) { setT0(performance.now()); sw.reset(); } setPos(p); };
  const lbl = { c1: "C₁ (47 мкФ)", c2: "C₂ (100 мкФ)", par: "C₁ ∥ C₂", ser: "C₁ і C₂ послідовно" }[which];

  const oop = useOopLevel() > 0;
  const VOLT = V2(10);
  const vp = meterPins(560, 40, VOLT, oop);
  const cp = panelPins(560, 360);
  const sp = supplyPins(40, 560);
  const wp = switch2Pins(300, 590);
  const rp = panelPins(620, 590, 200);
  return (
    <div className="w-full max-w-3xl">
      <Bench label={`Коло розряджання конденсатора ${lbl}. Перемикач: ${pos === 1 ? "заряджання" : "розряджання"}. Вольтметр ${fmtd(U)} В.`}>
        <Meter x={560} y={40} spec={VOLT} value={U} />
        <PanelPart x={560} y={360} kind="capacitor" name={lbl} title="Конденсатор" leftLabel="+" rightLabel="−" />
        <DcSupply x={40} y={560} volts="9 В" />
        <Switch2 x={300} y={590} pos={pos} onSet={set} l1="заряджання" l2="розряджання" />
        <PanelPart x={620} y={590} w={200} kind="resistor" name="R = 100 кОм" />
        <text x={60} y={60} fontSize="14" fill="#374151">Для перевірки формул з’єднань оберіть конденсатор нижче.</text>
        <Wire from={sp.plus} to={wp.p1} c1={[sp.plus[0] + 30, sp.plus[1] - 40]} c2={[wp.p1[0] - 10, wp.p1[1] - 60]} />
        <Wire from={wp.c} to={cp.a} c1={[wp.c[0] - 30, wp.c[1] - 160]} c2={[cp.a[0] - 80, cp.a[1] + 20]} />
        <Wire from={wp.p2} to={rp.a} c1={[wp.p2[0] + 30, wp.p2[1] + 10]} c2={[rp.a[0] - 30, rp.a[1] + 10]} />
        <Wire from={rp.b} to={cp.b} c1={[rp.b[0] + 40, rp.b[1] - 20]} c2={[cp.b[0] + 40, cp.b[1] + 60]} color="#111827" />
        <Cable pts={[cp.b, [960, cp.b[1] + 20], [968, 736], [30, 736], [24, 520], [sp.minus[0] - 20, sp.minus[1] - 30], sp.minus]} color="#111827" />
        <Wire from={vp.plus} to={cp.a} c1={[vp.plus[0], vp.plus[1] + 60]} c2={[cp.a[0], cp.a[1] - 70]} />
        <Wire from={vp.minus} to={cp.b} c1={[vp.minus[0], vp.minus[1] + 60]} c2={[cp.b[0], cp.b[1] - 70]} color="#111827" />
      </Bench>
      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <Pick label="Конденсатор:" value={which} disabled={pos === 2} onChange={setWhich} options={[{ v: "c1", t: "C₁" }, { v: "c2", t: "C₂" }, { v: "par", t: "паралельно" }, { v: "ser", t: "послідовно" }]} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={ctl} aria-pressed={pos === 1} onClick={() => set(1)}>Заряджання</button>
          <button type="button" className={ctl} aria-pressed={pos === 2} onClick={() => { set(2); sw.start(); }} disabled={pos === 2}>Розряджання (і секундомір)</button>
        </div>
        <StopwatchPanel sw={sw} />
        <p className="text-sm text-muted-foreground">Перемикач можна клацнути або перетягнути вниз (розряджання). Зупиніть секундомір, коли вольтметр покаже 4,5 В (половину від 9 В).</p>
      </div>
    </div>
  );
}

/* ---------------- місток Уітстона з реохордом ---------------- */

const RX = { r1: 68, r2: 150 };
export function WheatstoneBench() {
  const oop = useOopLevel() > 0;
  const [R0, setR0] = useState(100);
  const [x, setX] = useState<"r1" | "r2" | "ser" | "par">("r1");
  const [l1, setL1] = useState(50);
  const [key, setKey] = useState(false);
  const r1 = RX.r1 * 1.03, r2 = RX.r2 * 0.98;
  const Rx = x === "r1" ? r1 : x === "r2" ? r2 : x === "ser" ? r1 + r2 : (r1 * r2) / (r1 + r2);
  const bal = Rx / (Rx + R0) - l1 / 100;
  const g = key ? Math.max(-1.05, Math.min(1.05, bal * 25)) * 50 : 0; // мкА
  const GAL: MeterSpec = { title: "Гальванометр", unit: "μA", dunit: "мкА", max: 50, centerZero: true, decimals: 1, labels: ["−50", "−25", "0", "25", "50"], terms: [{ dx: 70, label: "" }, { dx: 210, label: "" }], dcolor: "#7c3aed" };
  const s = 0.75;
  const gp = meterPins(395, 30, GAL, oop, undefined, s);
  // реохорд: дріт від XA до XB на дерев’яній основі
  const XA = 110, XB = 890, YW = 560;
  const px = XA + ((XB - XA) * l1) / 100;
  const A: Pt = [XA - 30, YW], Bp: Pt = [XB + 30, YW];
  const rxp = panelPins(160, 300, 220), r0p = boxPins(620, 300);
  const bp = flatBatteryPins(60, 640), kp = keyPins(470, 660);
  const drag = useRef(false);
  const move = (e: React.PointerEvent<SVGGElement>) => {
    const el = e.currentTarget as SVGGraphicsElement; const ctm = el.getScreenCTM(); const svg = el.ownerSVGElement;
    if (!ctm || !svg) return;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(ctm.inverse());
    setL1(Math.round(Math.max(0, Math.min(100, ((p.x - XA) / (XB - XA)) * 100)) * 2) / 2);
  };
  return (
    <div className="w-full max-w-3xl">
      <Bench h={800} label={`Місток Уітстона: повзунок на ${fmtd(l1, 1)} см, гальванометр ${fmtd(g, 1)} мкА.`}>
        <Meter x={395} y={30} s={s} spec={GAL} value={g} dvalue={(g >= 0 ? "" : "−") + fmtd(Math.abs(g), 1)} />
        <PanelPart x={160} y={300} w={220} kind="resistor" name={x === "r1" ? "Rₓ = R₁" : x === "r2" ? "Rₓ = R₂" : x === "ser" ? "Rₓ = R₁ + R₂" : "Rₓ = R₁ ∥ R₂"} title="Невідомий опір Rₓ" />
        <ResistanceBox x={620} y={300} value={`R₀ = ${R0} Ом`} title="Магазин опорів R₀" />
        {/* реохорд */}
        <g onPointerDown={(e) => { drag.current = true; (e.currentTarget as Element).setPointerCapture(e.pointerId); move(e); }} onPointerMove={(e) => drag.current && move(e)} onPointerUp={() => (drag.current = false)}
          style={{ cursor: "ew-resize", touchAction: "none" }} role="slider" aria-label="Повзунок реохорда" aria-valuemin={0} aria-valuemax={100} aria-valuenow={l1}>
          <rect x={XA - 60} y={YW - 50} width={XB - XA + 120} height="110" rx="8" fill="url(#el-wood)" filter="url(#el-sh)" />
          <rect x={XA} y={YW + 16} width={XB - XA} height="30" fill="#fef3c7" stroke="#a16207" />
          {Array.from({ length: 101 }, (_, i) => (
            <line key={i} x1={XA + ((XB - XA) * i) / 100} x2={XA + ((XB - XA) * i) / 100} y1={YW + 16} y2={YW + 16 + (i % 10 === 0 ? 14 : i % 5 === 0 ? 10 : 6)} stroke="#111" strokeWidth="0.8" />
          ))}
          {Array.from({ length: 11 }, (_, i) => <text key={i} x={XA + ((XB - XA) * i) / 10} y={YW + 42} fontSize="11" textAnchor="middle">{i * 10}</text>)}
          <line x1={A[0]} y1={YW} x2={Bp[0]} y2={YW} stroke="url(#el-copper)" strokeWidth="3" />
          <rect x={XA - 6} y={YW - 10} width="12" height="20" fill="url(#el-brass)" />
          <rect x={XB - 6} y={YW - 10} width="12" height="20" fill="url(#el-brass)" />
          <g style={{ transform: `translateX(${px}px)`, transition: drag.current ? "none" : "transform .2s" }}>
            <rect x={-14} y={YW - 42} width="28" height="34" rx="5" fill="#111827" />
            <path d={`M-6,${YW - 8} L0,${YW} L6,${YW - 8} z`} fill="url(#el-brass)" />
          </g>
          <Caption x={(XA + XB) / 2} y={YW + 78}>Реохорд (дріт 100 см на лінійці)</Caption>
        </g>
        <Terminal at={A} /><Terminal at={Bp} /><Terminal at={[px, YW - 42]} />
        <FlatBattery x={60} y={640} title="Батарея 4,5 В" />
        <Key x={470} y={660} closed={key} onSet={setKey} />
        {/* з’єднання */}
        <Wire from={A} to={rxp.a} c1={[A[0] - 20, A[1] - 120]} c2={[rxp.a[0] - 60, rxp.a[1] + 30]} />
        <Wire from={rxp.b} to={r0p.a} c1={[rxp.b[0] + 90, rxp.b[1] + 30]} c2={[r0p.a[0] - 90, r0p.a[1] + 30]} />
        <Wire from={r0p.b} to={Bp} c1={[r0p.b[0] + 60, r0p.b[1] + 40]} c2={[Bp[0] + 20, Bp[1] - 120]} />
        <Wire from={gp.plus} to={rxp.b} c1={[gp.plus[0] - 40, gp.plus[1] + 40]} c2={[rxp.b[0] + 10, rxp.b[1] - 80]} />
        <Wire from={gp.minus} to={[px, YW - 42]} c1={[gp.minus[0] + 10, gp.minus[1] + 90]} c2={[px, YW - 160]} color="#111827" />
        <Wire from={bp.plus} to={A} c1={[bp.plus[0] - 10, 600]} c2={[A[0] - 10, A[1] + 50]} />
        <Wire from={bp.minus} to={kp.a} c1={[bp.minus[0] - 20, 780]} c2={[kp.a[0] - 40, 770]} color="#111827" />
        <Cable pts={[kp.b, [kp.b[0] + 80, 760], [980, 740], [985, YW + 30], Bp]} color="#111827" />
      </Bench>
      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <Pick label="Rₓ:" value={x} onChange={setX} options={[{ v: "r1", t: "R₁" }, { v: "r2", t: "R₂" }, { v: "ser", t: "R₁ + R₂" }, { v: "par", t: "R₁ ∥ R₂" }]} />
        <Pick label="R₀ (магазин):" value={R0} onChange={setR0} options={[10, 50, 100, 200].map((v) => ({ v, t: `${v} Ом` }))} />
        <Slider label="Повзунок l₁:" value={l1} min={0} max={100} step={0.5} onChange={setL1} show={`${fmtd(l1, 1)} см`} />
        <button type="button" className={ctl} onClick={() => setKey((k) => !k)} aria-pressed={key}>{key ? "Розімкнути ключ" : "Замкнути ключ"}</button>
        <p className="text-sm text-muted-foreground">Повзунок реохорда перетягуйте або клацніть у потрібне місце дроту; ключ — клацанням або перетягуванням важеля вниз. l₁ — від лівого кінця (біля Rₓ) до повзунка.</p>
      </div>
    </div>
  );
}

/* ---------------- «чорна скринька» ---------------- */

type Elem = { a: number; b: number; kind: "R" | "D" | "C" | "E"; v: number };
const BOXES: Record<number, Elem[]> = {
  1: [{ a: 1, b: 2, kind: "R", v: 220 }, { a: 2, b: 3, kind: "R", v: 470 }],
  2: [{ a: 1, b: 2, kind: "D", v: 0 }, { a: 2, b: 3, kind: "R", v: 330 }],
  3: [{ a: 1, b: 2, kind: "C", v: 100 }, { a: 2, b: 3, kind: "R", v: 1000 }],
  4: [{ a: 1, b: 3, kind: "E", v: 1.5 }, { a: 1, b: 2, kind: "R", v: 150 }],
};

function measure(box: Elem[], p: number, n: number, mode: "V" | "R", tSince: number): string {
  const paths: Elem[][] = [];
  for (const e of box) if ((e.a === p && e.b === n) || (e.a === n && e.b === p)) paths.push([e]);
  for (const e of box)
    for (const f of box)
      if (e !== f) {
        const mid = e.a === p ? e.b : e.b === p ? e.a : 0;
        if (mid && mid !== n && ((f.a === mid && f.b === n) || (f.b === mid && f.a === n))) paths.push([e, f]);
      }
  if (mode === "V") {
    let u = 0;
    for (const path of paths) for (const e of path) if (e.kind === "E") u = e.a === p ? e.v : -e.v;
    return fmtd(u, 2);
  }
  if (!paths.length) return "1";
  let best = Infinity;
  for (const path of paths) {
    let r = 0;
    let cur = p;
    for (const e of path) {
      if (e.kind === "R") r += e.v;
      if (e.kind === "E") r += 2;
      if (e.kind === "D") r += cur === e.a ? 610 : Infinity;
      if (e.kind === "C") r += 50 * Math.exp(tSince / 0.4);
      cur = e.a === cur ? e.b : e.a;
    }
    best = Math.min(best, r);
  }
  return best > 2e6 ? "1" : String(Math.round(best));
}

export function BlackBoxBench() {
  const [box, setBox] = useState(1);
  const [pair, setPair] = useState("1-2");
  const [rev, setRev] = useState(false);
  const [mode, setMode] = useState<"V" | "R">("R");
  const [t0, setT0] = useState(() => performance.now());
  const [, force] = useState(0);
  useEffect(() => {
    const id = setInterval(() => force((x) => x + 1), 120);
    return () => clearInterval(id);
  }, []);
  const [a, b] = pair.split("-").map(Number) as [number, number];
  const p = rev ? b : a, n = rev ? a : b;
  const val = measure(BOXES[box]!, p, n, mode, (performance.now() - t0) / 1000);
  const reconnect = (f: () => void) => { f(); setT0(performance.now()); };
  const term = (k: number): Pt => [110 + k * 110, 300];
  const mp = dmmPins(660, 60);
  return (
    <div className="w-full max-w-3xl">
      <Bench h={560} label={`Чорна скринька № ${box}. Мультиметр (${mode === "R" ? "омметр" : "вольтметр"}): червоний щуп на виводі ${p}, чорний на виводі ${n}. Показ ${val}.`}>
        <rect x={120} y={300} width={420} height={200} rx="12" fill="#111827" filter="url(#el-sh)" />
        <rect x={130} y={310} width={400} height={180} rx="8" fill="#1f2937" />
        <text x={330} y={420} fontSize="22" fontWeight="700" fill="#f9fafb" textAnchor="middle">«Чорна скринька» № {box}</text>
        {[1, 2, 3].map((k) => (
          <g key={k}>
            <rect x={term(k)[0] - 18} y={286} width="36" height="28" rx="4" fill="#374151" />
            <Terminal at={term(k)} color={k === p ? "#dc2626" : k === n ? "#111827" : "#9ca3af"} />
            <text x={term(k)[0]} y={276} fontSize="18" fontWeight="700" textAnchor="middle" fill="#374151">{k}</text>
          </g>
        ))}
        <Multimeter x={660} y={60} display={val} unit={mode === "R" ? "Ω" : "V⎓"} mode={mode === "R" ? "R" : "V"} />
        <Wire from={mp.v} to={term(p)} c1={[mp.v[0] + 20, 520]} c2={[term(p)[0] + 40, 240]} />
        <Wire from={mp.com} to={term(n)} c1={[mp.com[0] - 20, 540]} c2={[term(n)[0] + 20, 220]} color="#111827" />
        <Caption x={330} y={530}>Виводи скриньки 1, 2, 3 · показ «1» на омметрі — опір дуже великий (обрив)</Caption>
      </Bench>
      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <Pick label="Скринька:" value={box} onChange={(v) => reconnect(() => setBox(v))} options={[1, 2, 3, 4].map((v) => ({ v, t: `№ ${v}` }))} />
        <Pick label="Виводи:" value={pair} onChange={(v) => reconnect(() => setPair(v))} options={["1-2", "2-3", "1-3"].map((v) => ({ v, t: v.replace("-", "–") }))} />
        <Pick label="Режим мультиметра:" value={mode} onChange={(v) => reconnect(() => setMode(v))} options={[{ v: "R", t: "омметр Ω" }, { v: "V", t: "вольтметр V" }]} />
        <button type="button" className={ctl} onClick={() => reconnect(() => setRev((r) => !r))} aria-pressed={rev}>Поміняти щупи місцями</button>
        <p className="text-sm text-muted-foreground">Показ оновлюється в реальному часі — стежте, чи змінюється він після під’єднання. Мультиметр цифровий, як у справжньому досліді.</p>
      </div>
    </div>
  );
}

