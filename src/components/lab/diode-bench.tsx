"use client";

import { useEffect, useState } from "react";
import { useOopLevel } from "./oop-context";
import { DIODE_PARAMS, E_V, diodeCurrent, type DiodeElement } from "./diode-model";
import { Bench, Battery, Key, Meter, PanelPart, Rheostat, Wire, batteryPins, ctl, fmtd, keyPins, meterPins, panelPins, rheoPins, type MeterSpec } from "./elec/parts";

/**
 * Віртуальна установка «Напівпровідниковий діод» (9 клас, № 3; НУШ 11 кл., № 11).
 * Джерело 3 В → ключ → реостат (подільник напруги); з повзунка — амперметр → діод;
 * вольтметр паралельно до діода. Звичайна робота — стрілочні прилади (межі амперметра
 * вибирають клемою), ООП — цифрові прилади з автоматичною межею.
 * Прямий струм не повинен перевищувати допустимий, інакше елемент виходить з ладу.
 */

type Range = "uA" | "mA" | "A";
const RANGES: Record<Range, { k: number; max: number; labels: string[]; unit: string; title: string }> = {
  uA: { k: 1e6, max: 200, labels: ["0", "50", "100", "150", "200"], unit: "μA", title: "Мікроамперметр (клема «200 мкА»)" },
  mA: { k: 1e3, max: 200, labels: ["0", "50", "100", "150", "200"], unit: "mA", title: "Міліамперметр (клема «200 мА»)" },
  A: { k: 1, max: 2, labels: ["0", "0,5", "1", "1,5", "2"], unit: "A", title: "Амперметр (клема «2 А»)" },
};

const VOLT: MeterSpec = {
  title: "Вольтметр 0–3 В", unit: "V", dunit: "В", max: 3, labels: ["0", "1", "2", "3"], decimals: 2, dcolor: "#16a34a",
  terms: [{ dx: 70, label: "+3 В" }, { dx: 210, label: "−" }],
};

export function DiodeBench() {
  const oop = useOopLevel() > 0;
  const [pct, setPct] = useState(0);
  const [keyClosed, setKeyClosed] = useState(false);
  const [forward, setForward] = useState(true);
  const [element, setElement] = useState<DiodeElement>("rectifier");
  const [range, setRange] = useState<Range>("A");
  const [burned, setBurned] = useState(false);

  const voltage = keyClosed ? E_V * pct : 0;
  const raw = keyClosed ? diodeCurrent(element, forward, voltage) : 0;
  const current = burned ? 0 : raw;
  const params = DIODE_PARAMS[element];
  useEffect(() => {
    if (keyClosed && forward && !burned && raw > params.imax) setBurned(true);
  }, [keyClosed, forward, burned, raw, params.imax]);
  const glow = element === "led" && forward && !burned ? Math.min(1, current / 0.02) : 0;

  const R = RANGES[range];
  const AMP: MeterSpec = {
    title: oop ? "Амперметр" : R.title, unit: R.unit, dunit: "мА", max: R.max, labels: R.labels, decimals: 2,
    terms: [{ dx: 40, label: "200 мкА", id: "uA" }, { dx: 110, label: "2 А", id: "A" }, { dx: 180, label: "200 мА", id: "mA" }, { dx: 250, label: "−" }],
  };
  // цифровий амперметр: автоматична межа
  const mA = current * 1e3;
  const dAmpRaw = mA < 0.2 ? { v: (current * 1e6).toFixed(2), u: "мкА" } : mA < 200 ? { v: mA.toFixed(mA < 20 ? 2 : 1), u: "мА" } : { v: current.toFixed(3), u: "А" };
  const dAmp = { ...dAmpRaw, v: dAmpRaw.v.replace(".", ",") };

  // розміщення (див. ескіз): провідники не перехрещуються
  const VX = 560, VY = 40, MX = 60, MY = 180, DX = 560, DY = 360;
  const vp = meterPins(VX, VY, VOLT, oop);
  const ap = meterPins(MX, MY, AMP, oop, range);
  const dp = panelPins(DX, DY);
  const bp = batteryPins(40, 590, 2);
  const kp = keyPins(410, 600);
  const rp = rheoPins(600, 590);

  const reset = () => { setPct(0); setKeyClosed(false); setForward(true); setBurned(false); };
  const changeElement = (e: DiodeElement) => { setElement(e); reset(); };
  const anode = forward ? "анод" : "катод", cathode = forward ? "катод" : "анод";

  return (
    <div className="my-4 w-full max-w-3xl">
      <Bench label={`Установка з діодом. Ключ ${keyClosed ? "замкнено" : "розімкнено"}. Вольтметр ${fmtd(voltage)} В. Амперметр ${dAmp.v} ${dAmp.u}.`}>
        <text x="60" y="60" fontSize="13" fill="#374151">Елемент на панелі: {params.name}{forward ? "" : " (повернуто)"}</text>
        <Meter x={VX} y={VY} spec={VOLT} value={voltage} />
        <Meter x={MX} y={MY} spec={{ ...AMP, dunit: dAmp.u }} value={current * R.k} dvalue={dAmp.v} activeId={range} onTerm={(id) => setRange(id as Range)} />
        <PanelPart x={DX} y={DY} kind={element === "led" ? "led" : "diode"} name="VD1" title="Елемент на панелі" glow={glow} burned={burned} flip={!forward} leftLabel={anode} rightLabel={cathode} />
        <Battery x={40} y={590} cells={2} />
        <Key x={410} y={600} closed={keyClosed} onSet={setKeyClosed} />
        <Rheostat x={600} y={590} pos={pct} onPos={setPct} title="Реостат (подільник напруги)" />
        <Wire from={bp.plus} to={kp.a} c1={[385, 620]} c2={[400, 644]} />
        <Wire from={kp.b} to={rp.a} c1={[585, 650]} c2={[595, 690]} />
        <Wire from={bp.minus} to={rp.b} c1={[20, 750]} c2={[980, 755]} color="#111827" />
        <Wire from={rp.s} to={ap.plus} c1={[520, 540]} c2={[ap.plus[0] + 30, ap.plus[1] + 110]} />
        <Wire from={ap.minus} to={dp.a} c1={[ap.minus[0] + 120, ap.minus[1] + 40]} c2={[dp.a[0] - 120, dp.a[1] + 10]} />
        <Wire from={dp.b} to={rp.b} c1={[900, dp.b[1] + 10]} c2={[995, 560]} color="#111827" />
        <Wire from={vp.plus} to={dp.a} c1={[vp.plus[0], vp.plus[1] + 60]} c2={[dp.a[0], dp.a[1] - 70]} />
        <Wire from={vp.minus} to={dp.b} c1={[vp.minus[0], vp.minus[1] + 60]} c2={[dp.b[0], dp.b[1] - 70]} color="#111827" />
      </Bench>

      {burned && (
        <p className="mt-2 rounded border border-red-300 bg-red-50 p-2 text-sm text-red-700">
          Прямий струм перевищив максимально допустимий ({element === "led" ? "30 мА" : "1 А"}) — елемент вийшов з ладу.
          Натисніть «Скинути», щоб замінити його, і надалі стежте за амперметром.
        </p>
      )}
      {!oop && Math.abs(current * R.k) > R.max * 1.02 && (
        <p className="mt-2 rounded border border-amber-300 bg-amber-50 p-2 text-sm text-amber-800">Стрілка амперметра зашкалює — перенесіть провід на клему з більшою межею.</p>
      )}

      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={ctl} aria-pressed={keyClosed} onClick={() => setKeyClosed((k) => !k)}>{keyClosed ? "Розімкнути ключ" : "Замкнути ключ"}</button>
          <button type="button" className={ctl} onClick={() => setForward((f) => !f)}>Повернути елемент іншим боком</button>
          <button type="button" className={ctl} onClick={reset}>Скинути</button>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>Елемент:</span>
          <button type="button" className={ctl} aria-pressed={element === "rectifier"} onClick={() => changeElement("rectifier")}>діод</button>
          <button type="button" className={ctl} aria-pressed={element === "led"} onClick={() => changeElement("led")}>світлодіод</button>
          {!oop && (
            <>
              <span className="ml-2">Клема амперметра:</span>
              {(["A", "mA", "uA"] as Range[]).map((r) => (
                <button key={r} type="button" className={ctl} aria-pressed={range === r} onClick={() => setRange(r)}>{r === "A" ? "2 А" : r === "mA" ? "200 мА" : "200 мкА"}</button>
              ))}
            </>
          )}
        </div>
        <label className="flex flex-wrap items-center gap-2 text-sm">
          Повзунок реостата:
          <input type="range" min={0} max={1} step={0.005} value={pct} onChange={(e) => setPct(Number(e.target.value))} className="w-56" />
        </label>
        <p className="text-xs text-muted-foreground">
          Ключ замикайте клацанням або перетягуванням важеля вниз. Повзунок реостата перетягуйте або клацніть у потрібне місце реостата.
          {oop ? " Прилади цифрові — просто записуйте числа з табло." : " Межу амперметра змінюють, клацнувши іншу клему: для малих струмів — «200 мА» або «200 мкА». Ціна поділки залежить від межі."}
        </p>
      </div>
    </div>
  );
}
