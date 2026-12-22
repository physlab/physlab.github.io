import { useEffect, useRef, useState } from "react";
import { useOopLevel } from "./oop-context";
import {
  Bench, Cable, Caption, FlatBattery, Junction, Key, Meter, PanelPart, Rheostat, Terminal, Wire,
  ctl, flatBatteryPins, fmtd, keyPins, meterPins, panelPins, rheoPins, type MeterSpec, type Pt,
} from "./elec/parts";

/*
 * Модель «Електричне коло» (8 клас, лабораторні № 6–10) з реалістичними приладами.
 * Звичайна робота — стрілочні амперметр і вольтметр, ООП — цифрові.
 *  mode="av"       — резистор + реостат (№ 6);
 *  mode="series"   — два резистори послідовно, амперметр у трьох місцях, вольтметр на R1/R2/обох (№ 7);
 *  mode="parallel" — дві лампи паралельно, амперметр у нерозгалуженій частині або в лампі 1/2 (№ 8);
 *  mode="power"    — лампа + реостат, номінальні 3,5 В / 0,28 А (№ 9);
 *  mode="heater"   — нагрівник у калориметрі з водою, секундомір і термометр (№ 10).
 * Джерело: батарея 4,5 В, внутрішній опір 0,5 Ом. Реостат 0–20 Ом.
 *  mode="emf"      — ЕРС і внутрішній опір елемента 1,5 В (11 клас, № 2).
 * Ключ і реостат керуються клацанням або перетягуванням.
 */

export type CircuitMode = "av" | "series" | "parallel" | "power" | "heater" | "emf";

const E = 4.5;
const r = 0.5;
const RMAX = 20;

const AMP = (max: number): MeterSpec => ({
  title: "Амперметр", unit: "A", dunit: "А", max, decimals: 2,
  labels: max === 2 ? ["0", "0,5", "1", "1,5", "2"] : ["0", "0,2", "0,4", "0,6", "0,8", "1"],
  terms: [{ dx: 70, label: "+" }, { dx: 210, label: "−" }],
});
const VOLT: MeterSpec = {
  title: "Вольтметр", unit: "V", dunit: "В", max: 6, decimals: 2, dcolor: "#16a34a",
  labels: ["0", "1", "2", "3", "4", "5", "6"], terms: [{ dx: 70, label: "+" }, { dx: 210, label: "−" }],
};

export function CircuitBench({ mode, simple = false, resistors = false }: { mode: CircuitMode; simple?: boolean; /** паралельне з’єднання резисторів замість ламп (11 клас) */ resistors?: boolean }) {
  const oop = useOopLevel() > 0 || simple;
  const [on, setOn] = useState(false);
  const [pos, setPos] = useState(0.3); // повзунок реостата: опір = 20·pos
  const [aPos, setAPos] = useState<1 | 2 | 3>(1);
  const [vPos, setVPos] = useState<1 | 2 | 3>(3);
  const [time, setTime] = useState(0);
  const [heating, setHeating] = useState(false);
  const [vol, setVol] = useState(150);
  const raf = useRef(0);
  const Rr = Math.round(RMAX * pos * 10) / 10;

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
    let Rl = 12.5;
    for (let k = 0; k < 30; k++) { I = E / (r + Rr + Rl); Rl = 4 + 8.5 * (I / 0.28); }
    U = I * Rl; glow1 = Math.min(1, I / 0.3);
  } else if (mode === "emf") {
    // гальванічний елемент 1,5 В, r = 1,2 Ом; зовнішнє коло — реостат + захисний резистор 1 Ом
    const Ec = 1.5, rc = 1.2;
    I = Ec / (rc + 1 + Rr); U = Ec - I * rc;
  } else {
    const R = 2.5;
    I = E / (r + R); U = I * R;
  }
  if (!on && mode === "emf") { U = 1.5; I = 0; I1 = I2 = U1 = U2 = 0; glow1 = glow2 = 0; } else
  if (!on) { I = U = I1 = I2 = U1 = U2 = 0; glow1 = glow2 = 0; }

  const mW = vol / 1000;
  const tWater = 20 + (0.76 * (E / 3) * ((2.5 * E) / 3) * time) / (4200 * mW);
  useEffect(() => {
    if (!heating) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTime((t) => Math.min(1200, t + dt * 60));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [heating]);

  const shownA = mode === "parallel" ? (aPos === 1 ? I : aPos === 2 ? I1 : I2) : I;
  const shownV = mode === "series" ? (vPos === 1 ? U1 : vPos === 2 ? U2 : U) : U;
  const ampSpec = AMP(mode === "heater" ? 2 : 1);

  // ---- спільні елементи ----
  const bp = flatBatteryPins(40, 560);
  const kp = keyPins(300, 610);
  const toMinus = (from: Pt): Pt[] => [from, [972, from[1] + 40], [968, 736], [30, 736], [26, 540], [bp.minus[0] - 20, bp.minus[1] - 34], bp.minus];
  const battery = <FlatBattery x={40} y={560} />;
  const key = <Key x={300} y={610} closed={on} onSet={(c) => { setOn(c); if (!c) setHeating(false); }} />;

  let scene: React.ReactNode;
  if (mode === "emf") {
    // досліджуваний елемент на панелі («+» праворуч), вольтметр на його клемах
    const VX = 560, VY = 40, MX = 60, MY = 180, DX = 560, DY = 360;
    const VE: MeterSpec = { ...VOLT, title: "Вольтметр 0–3 В", max: 3, labels: ["0", "1", "2", "3"], reverse: true, terms: [{ dx: 70, label: "−" }, { dx: 210, label: "+3 В" }] };
    const vp = meterPins(VX, VY, VE, oop);
    const AE = { ...AMP(2) };
    const ap = meterPins(MX, MY, AE, oop);
    const dp = panelPins(DX, DY);
    const rp = rheoPins(540, 580, 400);
    scene = (
      <>
        <Meter x={VX} y={VY} spec={VE} value={shownV} />
        <Meter x={MX} y={MY} spec={AE} value={shownA} />
        <PanelPart x={DX} y={DY} kind="cell" name="досліджуваний елемент" title="Джерело струму" leftLabel="−" rightLabel="+" />
        <PanelPart x={40} y={560} w={200} kind="resistor" name="R = 1 Ом" title="Захисний резистор" />
        {key}
        <Rheostat x={540} y={580} w={400} pos={pos} onPos={setPos} title={`Реостат (${fmtd(Rr, 1)} Ом)`} />
        <Cable pts={[dp.b, [975, dp.b[1] + 40], [968, 736], [30, 736], [22, 660], [70, 632]]} />
        <Wire from={[210, 632]} to={kp.a} c1={[250, 660]} c2={[280, 670]} />
        <Wire from={kp.b} to={rp.a} c1={[470, 690]} c2={[530, 700]} />
        <Wire from={rp.s} to={ap.plus} c1={[520, 540]} c2={[ap.plus[0] + 30, ap.plus[1] + 110]} />
        <Wire from={ap.minus} to={dp.a} c1={[ap.minus[0] + 120, ap.minus[1] + 40]} c2={[dp.a[0] - 120, dp.a[1] + 10]} color="#111827" />
        <Wire from={vp.minus} to={dp.a} c1={[vp.minus[0], vp.minus[1] + 60]} c2={[dp.a[0], dp.a[1] - 70]} color="#111827" />
        <Wire from={vp.plus} to={dp.b} c1={[vp.plus[0], vp.plus[1] + 60]} c2={[dp.b[0], dp.b[1] - 70]} />
      </>
    );
  } else if (mode === "av" || mode === "power" || mode === "heater") {
    const VX = 560, VY = 40, MX = 60, MY = 180, DX = 560, DY = 360;
    const vp = meterPins(VX, VY, VOLT, oop);
    const ap = meterPins(MX, MY, ampSpec, oop);
    const dp = panelPins(DX, DY);
    const rp = rheoPins(540, 580, 400);
    scene = (
      <>
        <Meter x={VX} y={VY} spec={VOLT} value={shownV} />
        <Meter x={MX} y={MY} spec={ampSpec} value={shownA} />
        {mode === "heater" ? (
          <Calorimeter x={DX} y={DY - 20} t={tWater} vol={vol} heating={on} />
        ) : (
          <PanelPart x={DX} y={DY} kind={mode === "av" ? "resistor" : "lamp"} name={mode === "av" ? "R = 5 Ом" : "3,5 В; 0,28 А"} glow={glow1} title={mode === "av" ? "Резистор" : "Лампа"} />
        )}
        {battery}
        {key}
        {mode !== "heater" && <Rheostat x={540} y={580} w={400} pos={pos} onPos={setPos} title={`Реостат (${fmtd(Rr, 1)} Ом)`} />}
        <Wire from={bp.plus} to={kp.a} c1={[260, 600]} c2={[280, 660]} />
        {mode !== "heater" ? (
          <>
            <Wire from={kp.b} to={rp.a} c1={[470, 690]} c2={[530, 700]} />
            <Wire from={rp.s} to={ap.plus} c1={[520, 540]} c2={[ap.plus[0] + 30, ap.plus[1] + 110]} />
          </>
        ) : (
          <Wire from={kp.b} to={ap.plus} c1={[480, 560]} c2={[ap.plus[0] + 30, ap.plus[1] + 110]} />
        )}
        <Wire from={ap.minus} to={dp.a} c1={[ap.minus[0] + 120, ap.minus[1] + 40]} c2={[dp.a[0] - 120, dp.a[1] + 10]} />
        <Cable pts={toMinus(dp.b)} color="#111827" />
        <Wire from={vp.plus} to={dp.a} c1={[vp.plus[0], vp.plus[1] + 60]} c2={[dp.a[0], dp.a[1] - 70]} />
        <Wire from={vp.minus} to={dp.b} c1={[vp.minus[0], vp.minus[1] + 60]} c2={[dp.b[0], dp.b[1] - 70]} color="#111827" />
      </>
    );
  } else if (mode === "series") {
    const R1 = panelPins(330, 330), R2 = panelPins(640, 330);
    const VX = 560, VY = 36;
    const vp = meterPins(VX, VY, VOLT, oop);
    const s = 0.75;
    const AXY: Record<1 | 2 | 3, Pt> = { 1: [40, 250], 2: [470, 470], 3: [760, 470] };
    const [ax, ay] = AXY[aPos];
    const ap = meterPins(ax, ay, ampSpec, oop, undefined, s);
    const vA = vPos === 2 ? R2.a : R1.a, vB = vPos === 1 ? R1.b : R2.b;
    scene = (
      <>
        <PanelPart x={330} y={330} kind="resistor" name="R₁ = 4 Ом" title="Резистор R₁" />
        <PanelPart x={640} y={330} kind="resistor" name="R₂ = 6 Ом" title="Резистор R₂" bands={["#ca8a04", "#111", "#dc2626", "#d4af37"]} />
        <Meter x={VX} y={VY} spec={VOLT} value={shownV} />
        <Meter x={ax} y={ay} spec={{ ...ampSpec, title: `Амперметр (${aPos === 1 ? "I₁" : aPos === 2 ? "I₂" : "I"})` }} value={shownA} s={s} />
        {battery}
        {key}
        <Wire from={bp.plus} to={kp.a} c1={[260, 600]} c2={[280, 660]} />
        {aPos === 1 ? (
          <>
            <Wire from={kp.b} to={ap.plus} c1={[470, 600]} c2={[ap.plus[0] + 40, ap.plus[1] + 90]} />
            <Wire from={ap.minus} to={R1.a} c1={[ap.minus[0] + 60, ap.minus[1]]} c2={[R1.a[0] - 40, R1.a[1] + 40]} />
          </>
        ) : (
          <Wire from={kp.b} to={R1.a} c1={[440, 560]} c2={[R1.a[0] - 20, R1.a[1] + 80]} />
        )}
        {aPos === 2 ? (
          <>
            <Wire from={R1.b} to={ap.plus} c1={[R1.b[0], R1.b[1] + 60]} c2={[ap.plus[0], ap.plus[1] - 60]} />
            <Wire from={ap.minus} to={R2.a} c1={[ap.minus[0], ap.minus[1] - 60]} c2={[R2.a[0], R2.a[1] + 60]} />
          </>
        ) : (
          <Wire from={R1.b} to={R2.a} c1={[R1.b[0] + 40, R1.b[1] + 40]} c2={[R2.a[0] - 40, R2.a[1] + 40]} />
        )}
        {aPos === 3 ? (
          <>
            <Wire from={R2.b} to={ap.plus} c1={[R2.b[0], R2.b[1] + 60]} c2={[ap.plus[0], ap.plus[1] - 60]} />
            <Cable pts={toMinus(ap.minus)} color="#111827" />
          </>
        ) : (
          <Cable pts={toMinus(R2.b)} color="#111827" />
        )}
        <Wire from={vp.plus} to={vA} c1={[vp.plus[0], vp.plus[1] + 50]} c2={[vA[0], vA[1] - 80]} />
        <Wire from={vp.minus} to={vB} c1={[vp.minus[0], vp.minus[1] + 50]} c2={[vB[0], vB[1] - 80]} color="#111827" />
      </>
    );
  } else {
    // паралельно: лампи одна над одною, колодки J+ і J− — вузли розгалуження
    const L1 = panelPins(430, 270), L2 = panelPins(430, 440);
    const Jp: Pt = [320, 430], Jm: Pt = [790, 430];
    const s = 0.75;
    const VX = 410, VY = 30;
    const vp = meterPins(VX, VY, VOLT, oop, undefined, s);
    const AXY: Record<1 | 2 | 3, Pt> = { 1: [40, 170], 2: [40, 170], 3: [770, 470] };
    const [ax, ay] = AXY[aPos];
    const ap = meterPins(ax, ay, ampSpec, oop, undefined, s);
    scene = (
      <>
        <PanelPart x={430} y={270} kind={resistors ? "resistor" : "lamp"} name={resistors ? "R₁ = 10 Ом" : "Лампа 1"} glow={glow1} />
        <PanelPart x={430} y={440} kind={resistors ? "resistor" : "lamp"} name={resistors ? "R₂ = 15 Ом" : "Лампа 2"} glow={glow2} bands={["#a16207", "#16a34a", "#111", "#d4af37"]} />
        <Junction at={Jp} label="вузол" />
        <Junction at={Jm} label="вузол" />
        <Meter x={VX} y={VY} spec={VOLT} value={shownV} s={s} />
        <Meter x={ax} y={ay} spec={{ ...ampSpec, title: `Амперметр (${aPos === 1 ? "I" : aPos === 2 ? "I₁" : "I₂"})` }} value={shownA} s={s} />
        {battery}
        {key}
        <Wire from={bp.plus} to={kp.a} c1={[260, 600]} c2={[280, 660]} />
        {aPos === 1 ? (
          <>
            <Wire from={kp.b} to={ap.plus} c1={[440, 560]} c2={[ap.plus[0] + 20, ap.plus[1] + 120]} />
            <Wire from={ap.minus} to={Jp} c1={[ap.minus[0] + 40, ap.minus[1] + 10]} c2={[Jp[0] - 40, Jp[1] - 20]} />
          </>
        ) : (
          <Wire from={kp.b} to={Jp} c1={[440, 560]} c2={[Jp[0] - 10, Jp[1] + 80]} />
        )}
        {aPos === 2 ? (
          <>
            <Wire from={Jp} to={ap.plus} c1={[Jp[0] - 60, Jp[1] - 10]} c2={[ap.plus[0] + 10, ap.plus[1] + 60]} />
            <Wire from={ap.minus} to={L1.a} c1={[ap.minus[0] + 60, ap.minus[1] - 10]} c2={[L1.a[0] - 50, L1.a[1] - 10]} />
          </>
        ) : (
          <Wire from={Jp} to={L1.a} c1={[Jp[0] + 20, Jp[1] - 60]} c2={[L1.a[0] - 50, L1.a[1]]} />
        )}
        {aPos === 3 ? (
          <>
            <Cable pts={[Jp, [360, 560], [600, 600], [ap.plus[0] - 10, ap.plus[1] + 40], ap.plus]} />
            <Wire from={ap.minus} to={L2.a} c1={[ap.minus[0] + 20, ap.minus[1] + 120]} c2={[L2.a[0] - 40, L2.a[1] + 120]} />
          </>
        ) : (
          <Wire from={Jp} to={L2.a} c1={[Jp[0] + 20, Jp[1] + 60]} c2={[L2.a[0] - 50, L2.a[1]]} />
        )}
        <Wire from={L1.b} to={Jm} c1={[L1.b[0] + 50, L1.b[1]]} c2={[Jm[0] - 20, Jm[1] - 60]} color="#111827" />
        <Wire from={L2.b} to={Jm} c1={[L2.b[0] + 50, L2.b[1]]} c2={[Jm[0] - 20, Jm[1] + 60]} color="#111827" />
        <Cable pts={toMinus(Jm)} color="#111827" />
        <Wire from={vp.plus} to={L1.a} c1={[vp.plus[0], vp.plus[1] + 40]} c2={[L1.a[0], L1.a[1] - 60]} />
        <Wire from={vp.minus} to={L1.b} c1={[vp.minus[0], vp.minus[1] + 40]} c2={[L1.b[0], L1.b[1] - 60]} color="#111827" />
      </>
    );
  }

  const mm = Math.floor(time / 60), ss = Math.floor(time % 60);
  const B = (label: string, onClick: () => void, pressed?: boolean, disabled?: boolean) => (
    <button key={label} type="button" className={ctl + (simple ? " min-h-12 text-base" : "")} onClick={onClick} aria-pressed={pressed} disabled={disabled}>{label}</button>
  );

  return (
    <div className="w-full max-w-3xl">
      <Bench label={`Електричне коло. Ключ ${on ? "замкнено" : "розімкнено"}. Амперметр: ${fmtd(shownA)} А. Вольтметр: ${fmtd(shownV)} В.${mode === "heater" ? ` Час ${mm} хв ${ss} с. Температура води ${fmtd(tWater, 1)} °C.` : ""}`}>
        {scene}
        {mode === "heater" && (
          <g>
            <rect x="300" y="60" width="200" height="56" rx="10" fill="#0f172a" />
            <text x="316" y="94" fontSize="15" fill="#94a3b8">⏱</text>
            <text x="485" y="98" fontSize="28" fontFamily="DejaVu Sans Mono, monospace" fontWeight="700" fill="#86efac" textAnchor="end">{String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}</text>
            <text x="400" y="136" fontSize="12" textAnchor="middle" fill="#374151">секундомір (1 с моделі = 1 хв)</text>
          </g>
        )}
      </Bench>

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
        {(mode === "av" || mode === "power" || mode === "emf") && (
          <label className="flex flex-wrap items-center gap-2 text-sm">
            Повзунок реостата:
            <input type="range" min={0} max={1} step={0.025} value={pos} onChange={(e) => setPos(Number(e.target.value))} className="w-56" />
            <b>{fmtd(Rr, 1)} Ом</b>
          </label>
        )}
        {mode === "series" && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm">Амперметр:</span>
              {B("між джерелом і R₁ (I₁)", () => setAPos(1), aPos === 1)}
              {B("між R₁ і R₂ (I₂)", () => setAPos(2), aPos === 2)}
              {B("перед джерелом (I)", () => setAPos(3), aPos === 3)}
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
            {B(resistors ? "резистор R₁ (I₁)" : "лампа 1 (I₁)", () => setAPos(2), aPos === 2)}
            {B(resistors ? "резистор R₂ (I₂)" : "лампа 2 (I₂)", () => setAPos(3), aPos === 3)}
          </div>
        )}
        {mode === "heater" && !simple && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>Води в калориметрі:</span>
            {[120, 150].map((x) => B(`${x} мл`, () => { setVol(x); setTime(0); setHeating(false); }, vol === x, heating))}
            <span className="text-muted-foreground">Початкова температура 20 °C.</span>
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          Ключ замикайте клацанням або перетягуванням важеля вниз{mode === "av" || mode === "power" || mode === "emf" ? "; повзунок реостата перетягуйте або клацніть у потрібне місце реостата" : ""}.
          {oop ? " Прилади цифрові — записуйте числа з табло." : " Покази стрілочних приладів зчитуйте з урахуванням ціни поділки."}
        </p>
      </div>
    </div>
  );
}

/** Калориметр із нагрівником і термометром (клеми нагрівника на кришці: a — ліва, b — права) */
function Calorimeter({ x, y, t, vol, heating }: { x: number; y: number; t: number; vol: number; heating: boolean }) {
  const a: Pt = [x + 30, y + 92], b: Pt = [x + 200, y + 92];
  const lvl = y + 150 - (vol - 100) * 0.3;
  const oop = useOopLevel() > 0;
  const tFrac = Math.min(1, (t - 0) / 100);
  return (
    <g>
      <rect x={x + 20} y={y + 100} width="190" height="150" rx="10" fill="url(#el-steel)" filter="url(#el-sh)" />
      <rect x={x + 30} y={y + 110} width="170" height="132" rx="6" fill="#e5e7eb" />
      <rect x={x + 32} y={lvl} width="166" height={y + 240 - lvl} fill={t > 22 ? "#fca5a5" : "#93c5fd"} opacity=".8" />
      <path d={`M${x + 70},${y + 100} v70 q15,30 30,0 q15,-30 30,0 v-70`} fill="none" stroke="url(#el-copper)" strokeWidth="4" />
      {heating && <circle cx={x + 115} cy={y + 190} r="22" fill="#f97316" opacity=".18" />}
      <rect x={x + 10} y={y + 84} width="210" height="18" rx="4" fill="#475569" />
      <Terminal at={a} color="#dc2626" />
      <Terminal at={b} color="#111827" />
      {/* термометр */}
      <rect x={x + 160} y={y - 10} width="14" height="210" rx="7" fill="#f8fafc" stroke="#94a3b8" />
      <rect x={x + 164} y={y + 190 - 190 * tFrac} width="6" height={190 * tFrac + 6} fill="#dc2626" />
      <circle cx={x + 167} cy={y + 200} r="9" fill="#dc2626" />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i}>
          <line x1={x + 174} x2={x + 182} y1={y + 190 - i * 19} y2={y + 190 - i * 19} stroke="#334155" />
          <text x={x + 186} y={y + 194 - i * 19} fontSize="10" fill="#334155">{i * 10}</text>
        </g>
      ))}
      {oop && (
        <g>
          <rect x={x + 214} y={y + 20} width="110" height="40" rx="8" fill="#0f172a" />
          <text x={x + 316} y={y + 48} fontSize="20" fontFamily="DejaVu Sans Mono, monospace" fontWeight="700" fill="#86efac" textAnchor="end">{fmtd(t, 1)} °C</text>
        </g>
      )}
      <Caption x={x + 115} y={y + 274}>Нагрівник у калориметрі ({vol} мл води)</Caption>
    </g>
  );
}


/** 11 клас, № 1: послідовне і паралельне з’єднання резисторів (перемикання схеми) */
export function SeriesParallelBench() {
  const [kind, setKind] = useState<"series" | "parallel">("series");
  return (
    <div className="w-full max-w-3xl space-y-2">
      <div data-html2canvas-ignore className="flex flex-wrap items-center gap-2 text-sm">
        <span>З’єднання:</span>
        <button type="button" className={ctl} aria-pressed={kind === "series"} onClick={() => setKind("series")}>послідовне</button>
        <button type="button" className={ctl} aria-pressed={kind === "parallel"} onClick={() => setKind("parallel")}>паралельне</button>
      </div>
      <CircuitBench key={kind} mode={kind} resistors />
    </div>
  );
}
