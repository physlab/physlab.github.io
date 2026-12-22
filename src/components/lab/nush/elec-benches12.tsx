import { useState } from "react";
import { useOopLevel } from "../oop-context";
import { AcGenerator, Bench, Cable, Caption, Meter, PanelPart, Terminal, Wire, acPins, ctl, fmtd, meterPins, panelPins, type MeterSpec, type Pt } from "../elec/parts";
import { Pick } from "./kit";
import { jitter } from "../g10/kit";

/* Моделі НУШ 12 класу з реалістичними приладами: коло змінного струму, трансформатор */

const ACA = (max: number, labels: string[]): MeterSpec => ({ title: "Амперметр змінного струму", unit: "A~", dunit: "А", max, decimals: 3, labels, terms: [{ dx: 70, label: "~" }, { dx: 210, label: "~" }] });
const ACV = (max: number, labels: string[], title = "Вольтметр змінного струму"): MeterSpec => ({ title, unit: "V~", dunit: "В", max, decimals: 2, labels, dcolor: "#16a34a", terms: [{ dx: 70, label: "~" }, { dx: 210, label: "~" }] });

export function AcCircuitBench() {
  const oop = useOopLevel() > 0;
  const R = 30, Lh = 0.1, Rl = 4, Cf = 100e-6;
  const [nu, setNu] = useState(50);
  const [on, setOn] = useState(false);
  const [vOn, setVOn] = useState<"U" | "R" | "L" | "C">("U");
  const U = 12;
  const w = 2 * Math.PI * nu;
  const XL = w * Lh, XC = 1 / (w * Cf);
  const Z = Math.sqrt((R + Rl) ** 2 + (XL - XC) ** 2);
  const I = on ? U / Z : 0;
  const j = (s: number, x: number) => x * (1 + jitter(s + nu, 0.01));
  const read = { U: on ? j(2, U) : 0, R: j(3, I * R), L: j(4, I * Math.hypot(Rl, XL)), C: j(5, I * XC) };
  const pr = panelPins(250, 330, 210), pl = panelPins(500, 330, 210), pc = panelPins(750, 330, 210);
  const gp = acPins(40, 590);
  const s = 0.8;
  const AMP = ACA(1, ["0", "0,2", "0,4", "0,6", "0,8", "1"]);
  const VOLT = ACV(15, ["0", "5", "10", "15"]);
  const ap = meterPins(20, 60, AMP, oop, undefined, s);
  const vp = meterPins(640, 30, VOLT, oop, undefined, s);
  const [va, vb]: [Pt, Pt] = vOn === "R" ? [pr.a, pr.b] : vOn === "L" ? [pl.a, pl.b] : vOn === "C" ? [pc.a, pc.b] : [pr.a, pc.b];
  return (
    <div className="w-full max-w-3xl">
      <Bench label={`Коло змінного струму ${nu} Гц. Амперметр ${fmtd(j(1, I), 3)} А. Вольтметр (${vOn}) ${fmtd(read[vOn], 2)} В.`}>
        <Meter x={20} y={60} s={s} spec={AMP} value={j(1, I)} />
        <Meter x={640} y={30} s={s} spec={{ ...VOLT, title: `Вольтметр: ${vOn === "U" ? "на всьому колі" : vOn === "R" ? "на резисторі" : vOn === "L" ? "на котушці" : "на конденсаторі"}` }} value={read[vOn]} />
        <PanelPart x={250} y={330} w={210} kind="resistor" name="R = 30 Ом" title="Резистор" />
        <PanelPart x={500} y={330} w={210} kind="coil" name="L" title="Котушка" />
        <PanelPart x={750} y={330} w={210} kind="capacitor" name="C" title="Конденсатор" />
        <AcGenerator x={40} y={590} volts="12 В" freq={`${nu} Гц`} on={on} />
        <Wire from={gp.b} to={ap.plus} c1={[gp.b[0] + 40, 470]} c2={[ap.plus[0] + 20, ap.plus[1] + 120]} />
        <Wire from={ap.minus} to={pr.a} c1={[ap.minus[0] + 40, ap.minus[1] + 20]} c2={[pr.a[0] - 40, pr.a[1] - 10]} />
        <Wire from={pr.b} to={pl.a} c1={[pr.b[0] + 20, pr.b[1] + 40]} c2={[pl.a[0] - 20, pl.a[1] + 40]} />
        <Wire from={pl.b} to={pc.a} c1={[pl.b[0] + 20, pl.b[1] + 40]} c2={[pc.a[0] - 20, pc.a[1] + 40]} />
        <Cable pts={[pc.b, [975, pc.b[1] + 40], [968, 736], [30, 736], [24, 560], [gp.a[0] - 20, gp.a[1] - 30], gp.a]} color="#111827" />
        <Wire from={vp.plus} to={va} c1={[vp.plus[0], vp.plus[1] + 70]} c2={[va[0], va[1] - 120]} />
        <Wire from={vp.minus} to={vb} c1={[vp.minus[0], vp.minus[1] + 70]} c2={[vb[0], vb[1] - 120]} color="#111827" />
      </Bench>
      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <Pick label="Частота генератора:" value={nu} onChange={setNu} options={[{ v: 50, t: "50 Гц" }, { v: 100, t: "100 Гц" }, { v: 200, t: "200 Гц" }]} />
        <Pick label="Вольтметр під’єднати до:" value={vOn} onChange={setVOn} options={[{ v: "U", t: "усього кола (U)" }, { v: "R", t: "резистора" }, { v: "L", t: "котушки" }, { v: "C", t: "конденсатора" }]} />
        <button type="button" className={ctl} onClick={() => setOn((o) => !o)} aria-pressed={on}>{on ? "Вимкнути генератор" : "Увімкнути генератор"}</button>
        <p className="text-sm text-muted-foreground">Прилади змінного струму показують діючі значення.</p>
      </div>
    </div>
  );
}

export function TransformerBench() {
  const oop = useOopLevel() > 0;
  const [N1, setN1] = useState(240);
  const [N2, setN2] = useState(120);
  const [load, setLoad] = useState(false);
  const [on, setOn] = useState(true);
  const U1 = on ? 12 : 0;
  const k = N1 / N2;
  const U2idle = (U1 / k) * 0.97;
  const U2 = load ? U2idle * 0.93 : U2idle;
  const I2 = load ? U2 / 20 : 0;
  const I1 = on ? (load ? (U2 * I2) / (0.85 * 12) : 0) + 0.04 : 0;
  const j = (s: number, x: number) => x * (1 + jitter(s + N1 + N2 + (load ? 9 : 0), 0.01));
  const s = 0.62;
  const A1 = ACA(1, ["0", "0,5", "1"]); const A2 = ACA(2, ["0", "1", "2"]);
  const V1 = ACV(15, ["0", "5", "10", "15"], "Вольтметр U₁"); const Vm2 = ACV(30, ["0", "10", "20", "30"], "Вольтметр U₂");
  const a1p = meterPins(300, 540, A1, oop, undefined, s), v1p = meterPins(20, 170, V1, oop, undefined, s);
  const a2p = meterPins(540, 540, A2, oop, undefined, s), v2p = meterPins(806, 170, Vm2, oop, undefined, s);
  const gp = acPins(40, 590);
  // трансформатор: осердя і котушки
  const CX = 320, CY = 150;
  const t1: [Pt, Pt] = [[CX + 40, CY + 270], [CX + 120, CY + 270]];
  const t2: [Pt, Pt] = [[CX + 240, CY + 270], [CX + 320, CY + 270]];
  const turns = (n: number) => Math.max(4, Math.round(Math.sqrt(n) * 1.1));
  const loadP = panelPins(760, 590, 210);
  return (
    <div className="w-full max-w-3xl">
      <Bench label={`Трансформатор N₁ = ${N1}, N₂ = ${N2}. U₁ ${fmtd(j(1, U1), 1)} В, I₁ ${fmtd(j(2, I1), 3)} А, U₂ ${fmtd(j(3, U2), 2)} В, I₂ ${fmtd(j(4, I2), 3)} А.`}>
        <Meter x={300} y={540} s={s} spec={{ ...A1, title: "Амперметр I₁" }} value={j(2, I1)} />
        <Meter x={20} y={170} s={s} spec={V1} value={j(1, U1)} />
        <Meter x={540} y={540} s={s} spec={{ ...A2, title: "Амперметр I₂" }} value={j(4, I2)} />
        <Meter x={806} y={170} s={s} spec={Vm2} value={j(3, U2)} />
        {/* осердя */}
        <rect x={CX} y={CY} width="360" height="240" rx="6" fill="none" stroke="#64748b" strokeWidth="36" filter="url(#el-sh)" />
        {[CX, CX + 360].map((xx) => <rect key={xx} x={xx - 18} y={CY - 18} width="36" height="276" fill="url(#el-steel)" opacity=".6" />)}
        {/* котушки */}
        {[{ x: CX, n: N1, t: t1, c: "#b45309" }, { x: CX + 360, n: N2, t: t2, c: "#1d4ed8" }].map((c, ci) => (
          <g key={ci}>
            <rect x={c.x - 50} y={CY + 40} width="100" height="160" rx="10" fill={ci ? "#1e3a8a" : "#78350f"} />
            {Array.from({ length: turns(c.n) }, (_, i) => (
              <ellipse key={i} cx={c.x} cy={CY + 52 + (136 * i) / Math.max(1, turns(c.n) - 1)} rx="50" ry="6" fill="none" stroke={ci ? "#93c5fd" : "url(#el-copper)"} strokeWidth="3" />
            ))}
            <text x={c.x} y={CY + 230} fontSize="15" fontWeight="700" textAnchor="middle" fill="#f9fafb">N{ci ? "₂" : "₁"} = {c.n}</text>
            <line x1={c.x - 30} y1={CY + 200} x2={c.t[0][0]} y2={c.t[0][1]} stroke="url(#el-copper)" strokeWidth="2.5" />
            <line x1={c.x + 30} y1={CY + 200} x2={c.t[1][0]} y2={c.t[1][1]} stroke="url(#el-copper)" strokeWidth="2.5" />
            <Terminal at={c.t[0]} /><Terminal at={c.t[1]} />
          </g>
        ))}
        <Caption x={CX + 180} y={CY - 40}>Розбірний трансформатор</Caption>
        <AcGenerator x={40} y={590} volts="12 В" freq="50 Гц" on={on} title="Джерело змінної напруги" />
        {load ? <PanelPart x={760} y={590} w={210} kind="lamp" name="навантаження 20 Ом" glow={Math.min(1, I2 / 0.35)} /> : (
          <g>
            <rect x={760} y={590} width={210} height={120} rx="10" fill="#e5e7eb" stroke="#9ca3af" opacity=".5" />
            <text x={865} y={655} fontSize="14" textAnchor="middle" fill="#6b7280">навантаження вимкнено</text>
          </g>
        )}
        {/* первинне коло: генератор → A1 → котушка 1 → генератор; V1 паралельно котушці */}
        <Wire from={gp.b} to={a1p.plus} c1={[gp.b[0] + 40, gp.b[1] + 60]} c2={[a1p.plus[0] - 40, a1p.plus[1] + 40]} />
        <Wire from={a1p.minus} to={t1[1]} c1={[a1p.minus[0] + 30, a1p.minus[1] - 30]} c2={[t1[1][0], t1[1][1] + 60]} />
        <Wire from={t1[0]} to={gp.a} c1={[t1[0][0] - 20, t1[0][1] + 60]} c2={[gp.a[0] + 30, gp.a[1] - 90]} color="#111827" />
        <Wire from={v1p.plus} to={t1[0]} c1={[v1p.plus[0], v1p.plus[1] + 80]} c2={[t1[0][0] - 60, t1[0][1] - 10]} />
        <Wire from={v1p.minus} to={t1[1]} c1={[v1p.minus[0], v1p.minus[1] + 40]} c2={[t1[1][0] - 20, t1[1][1] - 60]} color="#111827" />
        {/* вторинне коло: котушка 2 → A2 → навантаження → котушка 2; V2 паралельно */}
        <Wire from={v2p.plus} to={t2[0]} c1={[v2p.plus[0], v2p.plus[1] + 40]} c2={[t2[0][0] + 20, t2[0][1] - 60]} />
        <Wire from={v2p.minus} to={t2[1]} c1={[v2p.minus[0], v2p.minus[1] + 80]} c2={[t2[1][0] + 60, t2[1][1] - 10]} color="#111827" />
        {load && (
          <>
            <Wire from={t2[0]} to={a2p.plus} c1={[t2[0][0] - 10, t2[0][1] + 60]} c2={[a2p.plus[0] - 30, a2p.plus[1] - 20]} />
            <Wire from={a2p.minus} to={loadP.a} c1={[a2p.minus[0] + 30, a2p.minus[1] + 20]} c2={[loadP.a[0] - 30, loadP.a[1] + 30]} />
            <Wire from={loadP.b} to={t2[1]} c1={[loadP.b[0] + 30, loadP.b[1] - 90]} c2={[t2[1][0] + 40, t2[1][1] + 60]} color="#111827" />
          </>
        )}
      </Bench>
      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <Pick label="Первинна котушка N₁:" value={N1} onChange={setN1} options={[120, 240, 600].map((v) => ({ v, t: String(v) }))} />
        <Pick label="Вторинна котушка N₂:" value={N2} onChange={setN2} options={[60, 120, 240, 600].map((v) => ({ v, t: String(v) }))} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={ctl} onClick={() => setLoad((l) => !l)} aria-pressed={load}>{load ? "Відключити навантаження" : "Підключити навантаження (з амперметром I₂)"}</button>
          <button type="button" className={ctl} onClick={() => setOn((o) => !o)} aria-pressed={on}>{on ? "Вимкнути джерело" : "Увімкнути джерело"}</button>
        </div>
        <p className="text-sm text-muted-foreground">Зверніть увагу на межі вимірювання приладів: вольтметр U₂ — до 30 В, амперметр I₂ — до 2 А.</p>
      </div>
    </div>
  );
}

/** 11 клас, № 4: індуктивність котушки в колі змінного струму (з осердям і без) */
export function InductanceBench() {
  const oop = useOopLevel() > 0;
  const [Ug, setUg] = useState(6);
  const [core, setCore] = useState(true);
  const [on, setOn] = useState(false);
  const nu = 50, w = 2 * Math.PI * nu, Rc = 12;
  const L = core ? 0.32 : 0.035;
  const Z = Math.hypot(Rc, w * L);
  const I = on ? Ug / (Z + 0.5) : 0;
  const U = on ? I * Z : 0;
  const j = (s: number, x: number) => x * (1 + jitter(s + Ug * 7 + (core ? 3 : 0), 0.01));
  const s = 0.9;
  const AMP = ACA(1, ["0", "0,2", "0,4", "0,6", "0,8", "1"]);
  const VOLT = ACV(15, ["0", "5", "10", "15"]);
  const ap = meterPins(40, 150, AMP, oop, undefined, s);
  const vp = meterPins(580, 40, VOLT, oop, undefined, s);
  const cp = panelPins(580, 360, 260);
  const gp = acPins(40, 590);
  return (
    <div className="w-full max-w-3xl">
      <Bench label={`Котушка ${core ? "із залізним осердям" : "без осердя"} у колі змінного струму 50 Гц. Амперметр ${fmtd(j(1, I), 3)} А, вольтметр ${fmtd(j(2, U), 2)} В.`}>
        <Meter x={40} y={150} s={s} spec={AMP} value={j(1, I)} />
        <Meter x={580} y={40} s={s} spec={VOLT} value={j(2, U)} />
        <PanelPart x={580} y={360} w={260} kind="coil" name={core ? "котушка з осердям" : "котушка без осердя"} title="Котушка" />
        {core && <rect x={630} y={424} width="160" height="16" rx="3" fill="url(#el-steel)" opacity=".85" />}
        <AcGenerator x={40} y={590} volts={`${Ug} В`} freq="50 Гц" on={on} />
        <Wire from={gp.b} to={ap.plus} c1={[gp.b[0] + 30, 500]} c2={[ap.plus[0] + 10, ap.plus[1] + 110]} />
        <Wire from={ap.minus} to={cp.a} c1={[ap.minus[0] + 140, ap.minus[1] + 30]} c2={[cp.a[0] - 120, cp.a[1] + 10]} />
        <Cable pts={[cp.b, [975, cp.b[1] + 40], [968, 736], [30, 736], [24, 560], [gp.a[0] - 20, gp.a[1] - 30], gp.a]} color="#111827" />
        <Wire from={vp.plus} to={cp.a} c1={[vp.plus[0], vp.plus[1] + 60]} c2={[cp.a[0], cp.a[1] - 70]} />
        <Wire from={vp.minus} to={cp.b} c1={[vp.minus[0], vp.minus[1] + 60]} c2={[cp.b[0], cp.b[1] - 70]} color="#111827" />
        <Caption x={720} y={560}>Частота струму 50 Гц</Caption>
      </Bench>
      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <Pick label="Напруга генератора:" value={Ug} onChange={setUg} options={[2, 4, 6, 8, 10, 12].map((v) => ({ v, t: `${v} В` }))} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={ctl} onClick={() => setOn((o) => !o)} aria-pressed={on}>{on ? "Вимкнути генератор" : "Увімкнути генератор"}</button>
          <button type="button" className={ctl} onClick={() => setCore((c) => !c)} aria-pressed={core}>{core ? "Вийняти осердя" : "Вставити осердя"}</button>
        </div>
        <p className="text-sm text-muted-foreground">Активний опір котушки (виміряний омметром) — 12 Ом. Прилади показують діючі значення.</p>
      </div>
    </div>
  );
}
