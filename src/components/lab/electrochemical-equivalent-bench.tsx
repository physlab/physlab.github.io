"use client";

import { useEffect, useState } from "react";
import { useOopLevel } from "./oop-context";
import { Bench, Cable, Caption, DcSupply, Key, Meter, Rheostat, Terminal, Wire, fmtd, keyPins, meterPins, rheoPins, supplyPins, type MeterSpec, type Pt } from "./elec/parts";
import {
  INITIAL_STATE,
  balanceReading,
  circuitCurrent,
  formatClock,
  randomBaseMass,
  step,
  type SimState,
} from "./electrochemical-equivalent-model";

/**
 * Virtual set-up for the "electrochemical equivalent" lab: a cell with copper
 * sulfate solution and two electrodes in a holder, a power supply, a key, an
 * ammeter, a rheostat, a clock and an electronic balance (0.01 g).
 *
 * The cathode (left electrode, marked with a black band) can be taken out,
 * blotted with a napkin and weighed. A wet electrode weighs more — the student
 * has to blot it before reading the balance. During electrolysis the current
 * slowly drifts, so it must be kept constant with the rheostat.
 */

const SPEEDS = [1, 10, 30, 60];
const TICK_MS = 100;

export function ElectrochemicalEquivalentBench() {
  const [sim, setSim] = useState<SimState>(INITIAL_STATE);
  const [baseMass, setBaseMass] = useState<number>(18.5);
  const [keyClosed, setKeyClosed] = useState(false);
  const [onBalance, setOnBalance] = useState(false);
  const [wet, setWet] = useState(false);
  const [pct, setPct] = useState(12);
  const [speed, setSpeed] = useState(10);
  const [paused, setPaused] = useState(false);

  // random initial mass of the cathode (client only, to avoid hydration mismatch)
  useEffect(() => {
    setBaseMass(randomBaseMass());
  }, []);

  const circuitClosed = keyClosed && !onBalance;

  // simulation clock
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setSim((s) => {
        let next = s;
        let left = (TICK_MS / 1000) * speed;
        while (left > 1e-9) {
          const dt = Math.min(1, left);
          next = step(next, circuitClosed, pct, dt);
          left -= dt;
        }
        return next;
      });
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [paused, speed, circuitClosed, pct]);

  const current = circuitCurrent(circuitClosed, pct, sim.elTime);
  const balance = onBalance ? balanceReading(baseMass, sim.depositMg, wet) : 0;
  const coat = Math.min(1, sim.depositMg / 350);

  const toggleCathode = () => {
    if (onBalance) {
      setOnBalance(false);
      setWet(false);
    } else {
      setOnBalance(true);
      setWet(true); // taken out of the solution — it is wet
    }
  };

  const reset = () => {
    setSim(INITIAL_STATE);
    setBaseMass(randomBaseMass());
    setKeyClosed(false);
    setOnBalance(false);
    setWet(false);
    setPct(12);
    setPaused(false);
  };

  const oop = useOopLevel() > 0;
  const AMP: MeterSpec = { title: "Амперметр", unit: "A", dunit: "А", max: 2, decimals: 2, labels: ["0", "0,5", "1", "1,5", "2"], terms: [{ dx: 70, label: "+" }, { dx: 210, label: "−" }] };
  const MX = 60, MY = 40;
  const ap = meterPins(MX, MY, AMP, oop);
  const sp = supplyPins(40, 560);
  const kp = keyPins(300, 640);
  const rp = rheoPins(560, 110, 400);
  const CX = 400, CY = 360; // посудина
  const cathodeT: Pt = [CX + 70, CY + 30], anodeT: Pt = [CX + 200, CY + 30];

  return (
    <div className="my-4 w-full max-w-3xl">
      <Bench label={`Установка для електролізу. Ключ ${keyClosed ? "замкнено" : "розімкнено"}. Амперметр ${fmtd(current)} А. Терези ${fmtd(balance)} г.`}>
        <Meter x={MX} y={MY} spec={AMP} value={current} />
        <Rheostat x={560} y={110} w={400} pos={pct / 100} onPos={(p) => setPct(Math.round(p * 100))} title="Реостат" />
        <DcSupply x={40} y={560} volts="6 В" />
        <Key x={300} y={640} closed={keyClosed} onSet={setKeyClosed} />
        {/* посудина з розчином і тримач електродів */}
        <g>
          <rect x={CX} y={CY + 60} width="270" height="200" rx="6" fill="#bfdbfe" opacity=".35" stroke="#64748b" strokeWidth="3" filter="url(#el-sh)" />
          <rect x={CX + 3} y={CY + 95} width="264" height="162" fill="#3b82f6" opacity=".45" />
          <rect x={CX - 10} y={CY + 40} width="290" height="16" rx="4" fill="#374151" />
          <rect x={CX + 190} y={CY + 56} width="22" height="170" rx="2" fill="#4b5563" />
          {!onBalance && (
            <g>
              <rect x={CX + 60} y={CY + 56} width="22" height="170" rx="2" fill="#78716c" />
              <rect x={CX + 60} y={CY + 56} width="22" height="170" rx="2" fill="#c2631d" opacity={coat * 0.9} />
              <rect x={CX + 60} y={CY + 60} width="22" height="8" fill="#000" />
            </g>
          )}
          <text x={CX + 71} y={CY + 245} fontSize="12" textAnchor="middle" fill="#1e3a8a">катод</text>
          <text x={CX + 201} y={CY + 245} fontSize="12" textAnchor="middle" fill="#1e3a8a">анод</text>
          <Terminal at={cathodeT} color="#111827" />
          <Terminal at={anodeT} color="#dc2626" />
          <Caption x={CX + 135} y={CY + 290}>Розчин CuSO₄</Caption>
        </g>
        {/* електронні терези */}
        <g>
          <rect x={720} y={590} width="240" height="60" rx="8" fill="#374151" filter="url(#el-sh)" />
          <rect x={750} y={570} width="180" height="14" rx="3" fill="url(#el-steel)" />
          <rect x={834} y={584} width="12" height="8" fill="#6b7280" />
          <rect x={760} y={604} width="160" height="34" rx="4" fill="url(#el-lcd)" />
          <text x={912} y={630} fontSize="22" fontFamily="DejaVu Sans Mono, monospace" fontWeight="700" textAnchor="end" fill="#1e2a14">{fmtd(balance)} г</text>
          {onBalance && (
            <g>
              <rect x={770} y={552} width="140" height="18" rx="2" fill="#78716c" />
              <rect x={770} y={552} width="140" height="18" rx="2" fill="#c2631d" opacity={coat * 0.9} />
              <rect x={772} y={552} width="10" height="18" fill="#000" />
              {wet && [790, 830, 870].map((xx) => <ellipse key={xx} cx={xx} cy={568} rx="5" ry="3" fill="#60a5fa" />)}
            </g>
          )}
          <Caption x={840} y={674}>Електронні терези (0,01 г)</Caption>
        </g>
        <Wire from={sp.plus} to={ap.plus} c1={[sp.plus[0] + 10, 430]} c2={[ap.plus[0] + 10, ap.plus[1] + 120]} />
        <Wire from={ap.minus} to={rp.s} c1={[ap.minus[0] + 120, ap.minus[1] - 10]} c2={[rp.s[0] - 80, rp.s[1] - 10]} />
        <Wire from={rp.b} to={anodeT} c1={[rp.b[0] + 10, rp.b[1] + 120]} c2={[anodeT[0] + 40, anodeT[1] - 90]} />
        <Wire from={cathodeT} to={kp.b} c1={[cathodeT[0] - 90, cathodeT[1] - 40]} c2={[kp.b[0] - 10, kp.b[1] - 200]} color="#111827" />
        <Cable pts={[kp.a, [kp.a[0] - 20, 730], [26, 730], [22, 520], [sp.minus[0] - 20, sp.minus[1] - 30], sp.minus]} color="#111827" />
      </Bench>

      <div className="mt-2 grid gap-2 text-sm" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))" }}>
        <div className="rounded border p-2">
          Годинник: <strong>{formatClock(sim.clock)}</strong>
          <div className="text-xs text-muted-foreground">години : хвилини : секунди</div>
        </div>
        <div className="rounded border p-2">
          Сила струму: <strong>{current.toFixed(2)} А</strong>
          <div className="text-xs text-muted-foreground">
            {circuitClosed
              ? "електроліз іде"
              : keyClosed && onBalance
                ? "катод поза розчином — коло розімкнене"
                : "ключ розімкнений"}
          </div>
        </div>
        <div className="rounded border p-2">
          Терези: <strong>{balance.toFixed(2)} г</strong>
          <div className="text-xs text-muted-foreground">
            {onBalance ? (wet ? "електрод мокрий" : "електрод сухий") : "катод у розчині"}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <button
          type="button"
          className="rounded border px-3 py-1"
          style={{ background: onBalance ? "#e7f5ff" : undefined }}
          onClick={toggleCathode}
        >
          {onBalance ? "Повернути катод у тримач" : "Вийняти катод і покласти на терези"}
        </button>
        <button
          type="button"
          className="rounded border px-3 py-1"
          disabled={!onBalance || !wet}
          onClick={() => setWet(false)}
        >
          Промокнути серветкою
        </button>
        <button
          type="button"
          className="rounded border px-3 py-1"
          style={{ background: keyClosed ? "#ffe3e3" : undefined }}
          onClick={() => setKeyClosed((k) => !k)}
        >
          {keyClosed ? "Розімкнути ключ" : "Замкнути ключ"}
        </button>
        <label className="flex items-center gap-2">
          реостат:
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={pct}
            onChange={(e) => setPct(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2">
          швидкість:
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="rounded border px-2 py-1"
          >
            {SPEEDS.map((v) => (
              <option key={v} value={v}>
                ×{v}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="rounded border px-3 py-1" onClick={() => setPaused((p) => !p)}>
          {paused ? "Продовжити" : "Пауза"}
        </button>
        <button type="button" className="rounded border px-3 py-1" onClick={reset}>
          Скинути
        </button>
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        Сила струму з часом трохи змінюється — підтримуйте її незмінною за
        допомогою реостата. Паузою зручно зафіксувати показ, поки ви
        записуєте результат. Мокрий електрод важчий — перед зважуванням
        його потрібно промокнути серветкою.
      </p>

    </div>
  );
}
