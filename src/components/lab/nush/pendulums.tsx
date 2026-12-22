import { useEffect, useRef, useState, type ReactNode } from "react";
import { LabForm, StudentBlock, Answer, Cell } from "../lab-form";
import { Section } from "../lab-shell";
import { Formula } from "@/components/formula";
import { Hint } from "../hint";
import { GraphTask } from "../graph-task";
import { XYChart } from "../xy-chart";
import { Conclusion, DataTable, ExpIntro, ModelButton, PhotoSection, Pick, StopwatchPanel, col, fmt, jitter, useStopwatch, type NVariant } from "./kit";

/* НУШ 11 клас, № 2 «Дослідження коливань пружинного маятника» і № 3 «…фізичного маятника» */

export function SpringPendulumBlank({ variant, media, sheetName }: { variant: NVariant; media?: ReactNode; sheetName: string }) {
  const phet = variant === "phet";
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />
      <Section title="Теоретичні відомості">
        <p>Період коливань пружинного маятника залежить від маси тягарця <i>m</i> і жорсткості пружини <i>k</i>:</p>
        <Formula math="T=2\pi\sqrt{\dfrac{m}{k}}\quad\Rightarrow\quad T^2=\dfrac{4\pi^2}{k}\,m" />
        <p>Отже, графік залежності <i>T</i><sup>2</sup>(<i>m</i>) — пряма, а за її кутовим коефіцієнтом можна знайти жорсткість пружини. Жорсткість можна виміряти й статично: <i>k</i> = <i>mg</i>/<i>x</i>.</p>
      </Section>
      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          {phet ? (
            <li>Відкрийте екран «Лабораторія» («Lab»). Увімкніть лінійку, секундомір і «Положення рівноваги». Тертя (затухання) — «Немає».</li>
          ) : (
            <li>Підвісьте пружину до лапки штатива, поруч закріпіть лінійку.</li>
          )}
          <li>Підвісьте тягарець масою 100 г і виміряйте видовження пружини <i>x</i> — для статичного вимірювання жорсткості.</li>
          <li>Відтягніть тягарець униз на 2–3 см і відпустіть. Виміряйте час <i>t</i> 10 повних коливань.</li>
          <li>Повторіть для тягарців 200, 300, 400 г (і 500 г, якщо є).</li>
        </ol>
        <p>Видовження під тягарцем 100 г: <i>x</i> = <Cell id="x0" type="number" /> м</p>
        <DataTable
          rows={5}
          cols={[
            { id: "m", text: "Маса m, кг", label: <>Маса <i>m</i>, кг</> },
            { id: "t", text: "Час 10 коливань t, с", label: <>Час 10 коливань <i>t</i>, с</> },
            { id: "T", text: "Період T, с", label: <>Період <i>T</i>, с</> },
            { id: "T2", text: "T², с²", label: <><i>T</i><sup>2</sup>, с²</> },
          ]}
        />
      </Section>
      <Section title="Опрацювання результатів експерименту">
        <p>1. Обчисліть період <i>T</i> = <i>t</i>/10 і квадрат періоду для кожного досліду.</p>
        <p>2. Побудуйте графік залежності <i>T</i><sup>2</sup>(<i>m</i>).</p>
        <GraphTask id="graph_T2_m" x={{ label: "Маса m, кг", min: 0, max: 0.6 }} y={{ label: "T², с²", min: 0, max: 1 }}>
          <XYChart xIds={col("m", 5)} yIds={col("T2", 5)} xLabel="Маса m, кг" yLabel="T², с²" />
        </GraphTask>
        <p>3. За графіком знайдіть кутовий коефіцієнт <i>K</i> = Δ(<i>T</i><sup>2</sup>)/Δ<i>m</i> і жорсткість пружини <i>k</i> = 4π²/<i>K</i>:</p>
        <Answer id="c1" rows={3} />
        <p>4. Обчисліть жорсткість статичним методом <i>k</i><sub>ст</sub> = <i>mg</i>/<i>x</i> і порівняйте два значення:</p>
        <Formula math="\varepsilon=\left|1-\dfrac{k}{k_{ст}}\right|\cdot100\,\%" />
        <Answer id="c2" rows={3} />
        <Hint title="Перевірте себе">
          <p>Для пружини жорсткістю 20 Н/м і тягарця 200 г період близько 0,63 с — 10 коливань тривають понад 6 с. Графік <i>T</i><sup>2</sup>(<i>m</i>) має проходити майже через початок координат.</p>
        </Hint>
      </Section>
      <PhotoSection variant={variant} />
      <Conclusion items={["як залежить період коливань пружинного маятника від маси тягарця;", "чи збігаються значення жорсткості, виміряні динамічним і статичним методами;", "основні причини похибки."]} />
    </LabForm>
  );
}

export function PhysicalPendulumBlank({ variant, media, sheetName }: { variant: NVariant; media?: ReactNode; sheetName: string }) {
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />
      <Section title="Теоретичні відомості">
        <p>
          Фізичний маятник — тверде тіло, що коливається навколо горизонтальної осі, яка не проходить через центр мас. Для
          однорідного стрижня завдовжки <i>L</i>, підвішеного на відстані <i>d</i> від центра мас:
        </p>
        <Formula math="T=2\pi\sqrt{\dfrac{I}{mgd}}=2\pi\sqrt{\dfrac{L^2/12+d^2}{gd}}" />
        <p>Зведена довжина <Formula math="l_{зв}=\dfrac{L^2/12+d^2}{d}" /> — довжина нитяного маятника з таким самим періодом.</p>
      </Section>
      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          <li>Виміряйте довжину стрижня <i>L</i>. Знайдіть його центр мас (точку рівноваги).</li>
          <li>Підвісьте стрижень на осі (через отвір) на відстані <i>d</i> від центра мас; виміряйте <i>d</i>.</li>
          <li>Відхиліть стрижень на невеликий кут (до 10°) і виміряйте час <i>t</i> 10 коливань.</li>
          <li>Повторіть для 5 різних відстаней <i>d</i>.</li>
        </ol>
        <p>Довжина стрижня <i>L</i> = <Cell id="L" type="number" /> м</p>
        <DataTable
          rows={5}
          cols={[
            { id: "d", text: "Відстань d, м", label: <>Відстань <i>d</i>, м</> },
            { id: "t", text: "Час 10 коливань t, с", label: <>Час 10 коливань <i>t</i>, с</> },
            { id: "T", text: "Період T, с", label: <>Період <i>T</i>, с</> },
            { id: "Tt", text: "Теоретичний період Tт, с", label: <><i>T</i><sub>т</sub>, с</> },
          ]}
        />
      </Section>
      <Section title="Опрацювання результатів експерименту">
        <p>1. Обчисліть період <i>T</i> = <i>t</i>/10 і теоретичний період <i>T</i><sub>т</sub> для кожного <i>d</i>. Розрахунок для досліду 1:</p>
        <Answer id="c1" rows={3} />
        <p>2. Побудуйте графік залежності <i>T</i>(<i>d</i>).</p>
        <GraphTask id="graph_T_d" x={{ label: "Відстань d, м", min: 0, max: 0.5 }} y={{ label: "Період T, с", min: 1, max: 2.5 }}>
          <XYChart xIds={col("d", 5)} yIds={col("T", 5)} xLabel="Відстань d, м" yLabel="Період T, с" />
        </GraphTask>
        <p>3. За якої відстані <i>d</i> період найменший? Порівняйте з теоретичним значенням <i>d</i> = <i>L</i>/√12.</p>
        <Answer id="c2" rows={3} />
        <p>4. Обчисліть відносну похибку для досліду з найменшим періодом:</p>
        <Formula math="\varepsilon=\left|1-\dfrac{T}{T_т}\right|\cdot100\,\%" />
        <Answer id="c3" rows={2} />
        <Hint title="Перевірте себе">
          <p>Для метрового стрижня найменший період (≈ 1,52 с) — при <i>d</i> ≈ 0,29 м. Коли вісь наближається до центра мас, період різко зростає.</p>
        </Hint>
      </Section>
      <PhotoSection variant={variant} />
      <Conclusion items={["від чого залежить період коливань фізичного маятника;", "чи підтвердив дослід теоретичну формулу;", "причини похибки."]} />
    </LabForm>
  );
}

/* ---------- Моделі ---------- */

const G = 9.81;

function useOsc(on: boolean, T: number, amp: number) {
  const [v, setV] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    if (!on) { setV(0); return; }
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      setV(amp * Math.exp(-t / 120) * Math.cos((2 * Math.PI * t) / T));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [on, T, amp]);
  return v;
}

export function SpringBench() {
  const k = 19.6;
  const [m, setM] = useState(0.1);
  const [on, setOn] = useState(false);
  const [run, setRun] = useState(0);
  const sw = useStopwatch();
  const T = 2 * Math.PI * Math.sqrt((m + 0.01) / k) * (1 + jitter(run, 0.003)); // 0,01 — третина маси пружини
  const y = useOsc(on, T, 0.025);
  const S = 600; // px/м
  const ext = (m * G) / k;
  const top = 30;
  const L0 = 0.12;
  const yEnd = top + (L0 + ext + y) * S;
  const coils = 14;
  const pts = Array.from({ length: coils * 2 + 1 }, (_, i) => `${200 + (i === 0 || i === coils * 2 ? 0 : i % 2 ? 14 : -14)},${top + ((yEnd - top) * i) / (coils * 2)}`).join(" ");
  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 520 420" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif" aria-label={`Пружинний маятник, тягарець ${m * 1000} г`}>
        <rect width="520" height="420" rx="12" fill="#fff" stroke="#94a3b8" />
        <rect x="120" y="20" width="160" height="10" fill="#64748b" />
        <polyline points={pts} fill="none" stroke="#334155" strokeWidth="2" />
        <rect x="182" y={yEnd} width="36" height={18 + m * 40} rx="3" fill="#b45309" stroke="#111827" />
        <text x="226" y={yEnd + 14} fontSize="11">{Math.round(m * 1000)} г</text>
        <rect x="300" y={top} width="30" height={0.6 * S} fill="#fde68a" stroke="#334155" />
        {Array.from({ length: 61 }, (_, i) => i).map((cm) => (
          <g key={cm}>
            <line x1="300" x2={300 + (cm % 5 === 0 ? 14 : 7)} y1={top + cm * 6} y2={top + cm * 6} stroke="#111" strokeWidth="0.6" />
            {cm % 5 === 0 && <text x="334" y={top + cm * 6 + 4} fontSize="9">{cm}</text>}
          </g>
        ))}
        <text x="300" y="20" fontSize="10">см</text>
        <line x1="180" x2="296" y1={top + (L0 + ext) * S} y2={top + (L0 + ext) * S} stroke="#dc2626" strokeDasharray="4 3" />
        <text x="370" y="60" fontSize="11">Без тягарця нижній</text>
        <text x="370" y="75" fontSize="11">кінець пружини —</text>
        <text x="370" y="90" fontSize="11">на позначці 12 см</text>
      </svg>
      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <Pick label="Тягарець:" value={m} disabled={on} onChange={setM} options={[0.1, 0.2, 0.3, 0.4, 0.5].map((v) => ({ v, t: `${v * 1000} г` }))} />
        <div className="flex flex-wrap gap-2">
          <ModelButton onClick={() => { setRun((r) => r + 1); setOn(true); }} disabled={on}>Відтягнути й відпустити</ModelButton>
          <ModelButton onClick={() => setOn(false)} disabled={!on}>Зупинити</ModelButton>
        </div>
        <StopwatchPanel sw={sw} />
        <p className="text-sm text-muted-foreground">Червона пунктирна лінія — положення рівноваги. Коливання відбуваються в справжньому часі.</p>
      </div>
    </div>
  );
}

export function PhysPendulumBench() {
  const L = 1.0;
  const holes = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45];
  const [d, setD] = useState(0.45);
  const [on, setOn] = useState(false);
  const [run, setRun] = useState(0);
  const sw = useStopwatch();
  const T = 2 * Math.PI * Math.sqrt((L * L / 12 + d * d) / (G * d)) * (1 + 0.0025) * (1 + jitter(run, 0.003));
  const phi = useOsc(on, T, 0.14);
  const S = 260;
  const P = { x: 260, y: 130 };
  // стрижень: центр мас на відстані d нижче осі
  const top = -(L / 2 - d), bot = L / 2 + d;
  const rot = (s: number) => ({ x: P.x + Math.sin(phi) * s * S, y: P.y + Math.cos(phi) * s * S });
  const a = rot(top), b = rot(bot);
  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 520 430" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif" aria-label={`Фізичний маятник: стрижень 1 м, вісь на відстані ${Math.round(d * 100)} см від центра`}>
        <rect width="520" height="430" rx="12" fill="#fff" stroke="#94a3b8" />
        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#475569" strokeWidth="12" strokeLinecap="round" />
        {holes.flatMap((h) => [-h, h]).concat([0]).map((s) => {
          const q = rot(s + d);
          return <circle key={s} cx={q.x} cy={q.y} r="2.5" fill={s === 0 ? "#facc15" : "#e2e8f0"} />;
        })}
        <circle cx={P.x} cy={P.y} r="5" fill="#dc2626" />
        <text x="290" y="134" fontSize="12">вісь</text>
        <text x="20" y="400" fontSize="12">Стрижень L = 1,00 м, отвори через 5 см від центра (жовта точка — центр мас)</text>
      </svg>
      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <Pick label="Вісь на відстані d від центра:" value={d} disabled={on} onChange={setD} options={holes.map((v) => ({ v, t: `${Math.round(v * 100)} см` }))} />
        <div className="flex flex-wrap gap-2">
          <ModelButton onClick={() => { setRun((r) => r + 1); setOn(true); }} disabled={on}>Відхилити й відпустити</ModelButton>
          <ModelButton onClick={() => setOn(false)} disabled={!on}>Зупинити</ModelButton>
        </div>
        <StopwatchPanel sw={sw} />
        <p className="text-sm text-muted-foreground">Відстань <i>d</i> = {fmt(d, 2)} м. Виміряйте час 10 коливань.</p>
      </div>
    </div>
  );
}
