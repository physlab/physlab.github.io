import { useEffect, useRef, useState, type ReactNode } from "react";
import { LabForm, StudentBlock, Answer, Cell } from "../lab-form";
import { Section } from "../lab-shell";
import { Formula } from "@/components/formula";
import { Hint } from "../hint";
import { GraphTask } from "../graph-task";
import { XYChart } from "../xy-chart";
import { Conclusion, DataTable, ExpIntro, ModelButton, PhotoSection, Pick, Slider, col, fmt, jitter, type NVariant } from "./kit";

/* НУШ 11 клас, № 4 «Вимірювання довжини звукової хвилі та швидкості звуку» і № 5 «Вивчення явища резонансу» */

export function SoundBlank({ variant, media, sheetName }: { variant: NVariant; media?: ReactNode; sheetName: string }) {
  const phet = variant === "phet";
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />
      <Section title="Теоретичні відомості">
        <p>
          Над відкритим кінцем трубки, частково заповненої водою, звучить камертон частотою ν. Коли довжина повітряного стовпа <i>L</i>
          дорівнює непарній кількості чвертей довжини хвилі, виникає стояча хвиля — звук помітно посилюється (акустичний резонанс):
        </p>
        <Formula math="L_1\approx\dfrac{\lambda}{4},\quad L_2\approx\dfrac{3\lambda}{4}\quad\Rightarrow\quad \lambda=2\,(L_2-L_1),\qquad v=\lambda\nu" />
        <p>Різниця <i>L</i><sub>2</sub> − <i>L</i><sub>1</sub> не залежить від поправки на відкритий кінець трубки, тому дає точніший результат.</p>
      </Section>
      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        {phet ? (
          <ol className="list-decimal space-y-1 pl-5">
            <li>Відкрийте екран «Хвилі» («Waves»), виберіть звук (динамік). Увімкніть рулетку й секундомір.</li>
            <li>Задайте частоту. Зупиніть симуляцію (пауза) і рулеткою виміряйте відстань між кількома сусідніми гребенями; поділіть на їх кількість — це λ.</li>
            <li>Повторіть для трьох різних частот. Частоту визначте за шкалою генератора.</li>
          </ol>
        ) : (
          <ol className="list-decimal space-y-1 pl-5">
            <li>Заповніть трубку водою {variant === "model" ? "(у моделі рівень води змінюють повзунком)" : "і з’єднайте її гумовою трубкою з посудиною, щоб змінювати рівень води"}.</li>
            <li>Ударте камертон і тримайте його над трубкою. Повільно опускайте рівень води, знайдіть перше положення, коли звук найгучніший; виміряйте <i>L</i><sub>1</sub>.</li>
            <li>Опускайте рівень далі, знайдіть друге положення резонансу <i>L</i><sub>2</sub>.</li>
            <li>Повторіть для камертонів інших частот.</li>
          </ol>
        )}
        <p>Температура повітря <i>t</i> = <Cell id="temp" type="number" /> °C</p>
        <DataTable
          rows={3}
          cols={[
            { id: "nu", text: "Частота ν, Гц", label: <>Частота ν, Гц</> },
            { id: "L1", text: "L₁, м", label: <><i>L</i><sub>1</sub>, м</> },
            { id: "L2", text: "L₂, м", label: <><i>L</i><sub>2</sub>, м</> },
            { id: "lam", text: "Довжина хвилі λ, м", label: <>Довжина хвилі λ, м</> },
            { id: "v", text: "Швидкість v, м/с", label: <>Швидкість <i>v</i>, м/с</> },
          ]}
        />
        {phet && <p className="text-sm text-muted-foreground">У варіанті з симуляцією стовпці <i>L</i><sub>1</sub>, <i>L</i><sub>2</sub> можна не заповнювати — λ виміряйте рулеткою.</p>}
      </Section>
      <Section title="Опрацювання результатів експерименту">
        <p>1. Обчисліть довжину хвилі й швидкість звуку для кожного досліду. Розрахунок для досліду 1:</p>
        <Answer id="c1" rows={3} />
        <p>2. Обчисліть середню швидкість звуку і порівняйте з табличним значенням <Formula math="v_т\approx 331+0{,}6\,t\ \text{м/с}" /></p>
        <Formula math="\varepsilon=\left|1-\dfrac{v_{сер}}{v_т}\right|\cdot100\,\%" />
        <Answer id="c2" rows={3} />
        <Hint title="Перевірте себе">
          <p>За 20 °C звук поширюється зі швидкістю близько 343 м/с; для камертона 440 Гц λ ≈ 0,78 м, тож <i>L</i><sub>1</sub> ≈ 19 см, <i>L</i><sub>2</sub> ≈ 58 см.</p>
        </Hint>
      </Section>
      <PhotoSection variant={variant} />
      <Conclusion items={["як ви визначили довжину звукової хвилі та швидкість звуку;", "чи залежить швидкість звуку від частоти;", "причини похибки (визначення положення резонансу на слух, температура)."]} />
    </LabForm>
  );
}

export function ResonanceBlank({ variant, media, sheetName }: { variant: NVariant; media?: ReactNode; sheetName: string }) {
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />
      <Section title="Теоретичні відомості">
        <p>
          Під дією періодичної зовнішньої сили частотою ν система здійснює вимушені коливання. Їх амплітуда різко зростає, коли ν
          наближається до власної частоти коливань системи — це <b>резонанс</b>. Для пружинного маятника
        </p>
        <Formula math="\nu_0=\dfrac{1}{2\pi}\sqrt{\dfrac{k}{m}}" />
        <p>Чим менше затухання, тим вищий і вужчий резонансний пік.</p>
      </Section>
      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          <li>Визначте власну частоту маятника: відхиліть тягарець і виміряйте час 10 вільних коливань. ν<sub>0</sub> = 10/<i>t</i>.</li>
          <li>{variant === "model" ? "Увімкніть двигун (збудник)" : "Увімкніть збудник коливань (двигун з ексцентриком або генератор із вібратором)"}; встановіть частоту ν.</li>
          <li>Зачекайте, поки коливання стануть усталеними, і виміряйте їх амплітуду <i>A</i> за шкалою.</li>
          <li>Повторіть для 8 частот, ближче до резонансу — частіше.</li>
          <li>Збільште затухання {variant === "model" ? "(перемикач «велике»)" : "(опустіть тягарець-лопать у воду)"} і повторіть кілька вимірювань біля резонансу.</li>
        </ol>
        <p>Власна частота: <i>t</i><sub>10</sub> = <Cell id="t10" type="number" /> с, ν<sub>0</sub> = <Cell id="nu0" type="number" /> Гц</p>
        <DataTable
          rows={8}
          cols={[
            { id: "nu", text: "Частота збудника ν, Гц", label: <>Частота ν, Гц</> },
            { id: "A", text: "Амплітуда A, см (мале затухання)", label: <>Амплітуда <i>A</i>, см (мале затухання)</> },
            { id: "B", text: "Амплітуда A, см (велике затухання)", label: <>Амплітуда <i>A</i>, см (велике затухання)</> },
          ]}
        />
      </Section>
      <Section title="Опрацювання результатів експерименту">
        <p>1. Побудуйте резонансну криву — графік залежності амплітуди від частоти <i>A</i>(ν) для малого затухання.</p>
        <GraphTask id="graph_A_nu" x={{ label: "Частота ν, Гц", min: 0, max: 2 }} y={{ label: "Амплітуда A, см", min: 0, max: 12 }}>
          <XYChart xIds={col("nu", 8)} yIds={col("A", 8)} xLabel="Частота ν, Гц" yLabel="Амплітуда A, см" />
        </GraphTask>
        <p>2. За графіком визначте резонансну частоту ν<sub>рез</sub> і порівняйте її з власною частотою ν<sub>0</sub>:</p>
        <Formula math="\varepsilon=\left|1-\dfrac{\nu_{рез}}{\nu_0}\right|\cdot100\,\%" />
        <Answer id="c1" rows={3} />
        <p>3. Як вплинуло збільшення затухання на висоту і ширину резонансного піку?</p>
        <Answer id="c2" rows={3} />
      </Section>
      <PhotoSection variant={variant} />
      <Conclusion items={["за якої умови спостерігається резонанс;", "як затухання впливає на резонансну криву;", "приклади корисного й шкідливого прояву резонансу."]} />
    </LabForm>
  );
}

/* ---------- Модель: резонансна трубка з камертоном ---------- */

export function SoundTubeBench() {
  const [nu, setNu] = useState(440);
  const [L, setL] = useState(0.1);
  const v = 343.4;
  const lam = v / nu;
  const e = 0.012; // поправка на відкритий кінець
  // гучність: резонанси при L + e = (2n−1)λ/4
  const phase = ((L + e) / (lam / 4) - 1) / 2;
  const dist = Math.abs(phase - Math.round(phase));
  const loud = Math.max(0.04, Math.exp(-(((dist * lam) / 2 / 0.012) ** 2)) * (1 - 0.15 * Math.round(phase)));
  const S = 380; // px/м
  const top = 40;
  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 520 380" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif" aria-label={`Резонансна трубка, камертон ${nu} Гц, довжина стовпа повітря ${Math.round(L * 100)} см`}>
        <rect width="520" height="380" rx="12" fill="#fff" stroke="#94a3b8" />
        <rect x="150" y={top} width="40" height={0.85 * S} fill="#f1f5f9" stroke="#334155" strokeWidth="2" />
        <rect x="152" y={top + L * S} width="36" height={(0.85 - L) * S - 2} fill="#93c5fd" />
        <path d={`M152 ${top + L * S} q9 -4 18 0 q9 4 16 0`} fill="none" stroke="#1d4ed8" />
        <g transform="translate(170 22)">
          <rect x="-16" y="-12" width="6" height="18" fill="#64748b" />
          <rect x="10" y="-12" width="6" height="18" fill="#64748b" />
          <rect x="-16" y="6" width="32" height="5" fill="#64748b" />
          <text x="22" y="0" fontSize="11">{nu} Гц</text>
        </g>
        <rect x="200" y={top} width="28" height={0.85 * S} fill="#fde68a" stroke="#334155" />
        {Array.from({ length: 86 }, (_, i) => i).map((cm) => (
          <g key={cm}>
            <line x1="200" x2={200 + (cm % 10 === 0 ? 14 : cm % 5 === 0 ? 9 : 5)} y1={top + (cm * S) / 100} y2={top + (cm * S) / 100} stroke="#111" strokeWidth="0.6" />
            {cm % 10 === 0 && <text x="232" y={top + (cm * S) / 100 + 4} fontSize="9">{cm}</text>}
          </g>
        ))}
        <text x="300" y="60" fontSize="12">Гучність звуку</text>
        <rect x="300" y="70" width="180" height="16" rx="4" fill="#e2e8f0" />
        <rect x="300" y="70" width={180 * loud} height="16" rx="4" fill={loud > 0.6 ? "#16a34a" : "#64748b"} />
        <text x="300" y="120" fontSize="12">Довжина стовпа повітря L — від</text>
        <text x="300" y="136" fontSize="12">верхнього краю трубки до води</text>
        <text x="300" y="160" fontSize="12">(шкала в сантиметрах). t = 20 °C</text>
      </svg>
      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <Pick label="Камертон:" value={nu} onChange={setNu} options={[{ v: 440, t: "440 Гц" }, { v: 512, t: "512 Гц" }, { v: 680, t: "680 Гц" }]} />
        <Slider label="Рівень води (L):" value={L} min={0.02} max={0.8} step={0.002} onChange={setL} show={`${fmt(L * 100, 1)} см`} />
        <p className="text-sm text-muted-foreground">Плавно змінюйте рівень і знайдіть положення, де гучність найбільша.</p>
      </div>
    </div>
  );
}

/* ---------- Модель: пружинний маятник зі збудником ---------- */

export function ResonanceBench() {
  const k = 15.8, m = 0.4; // ν0 ≈ 1,0 Гц
  const nu0 = Math.sqrt(k / m) / (2 * Math.PI);
  const [nu, setNu] = useState(0.6);
  const [damp, setDamp] = useState<"lo" | "hi">("lo");
  const [on, setOn] = useState(false);
  const [y, setY] = useState(0);
  const raf = useRef(0);
  const gamma = damp === "lo" ? 0.3 : 1.0; // 1/с
  const w = 2 * Math.PI * nu, w0 = 2 * Math.PI * nu0;
  const F = 0.8; // см·с⁻² у масштабі
  const A = (F * w0 * w0 * 0.012) / Math.sqrt((w0 * w0 - w * w) ** 2 + (2 * gamma * w) ** 2) * 100 * (1 + jitter(Math.round(nu * 100), 0.02));
  useEffect(() => {
    if (!on) { setY(0); return; }
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      const grow = 1 - Math.exp(-gamma * t * 1.2); // встановлення коливань
      setY(Math.min(A, 14) * grow * Math.sin(w * t));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [on, A, w, gamma]);
  const top = 70, S = 10; // px/см
  const yEnd = 180 + y * S;
  const coils = 12;
  const crank = 6 * Math.sin(on ? w * (performance.now() / 1000) : 0);
  const pts = Array.from({ length: coils * 2 + 1 }, (_, i) => `${200 + (i === 0 || i === coils * 2 ? 0 : i % 2 ? 12 : -12)},${top + crank + ((yEnd - top - crank) * i) / (coils * 2)}`).join(" ");
  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 520 380" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif" aria-label={`Вимушені коливання пружинного маятника, частота збудника ${fmt(nu)} Гц`}>
        <rect width="520" height="380" rx="12" fill="#fff" stroke="#94a3b8" />
        <circle cx="200" cy="40" r="18" fill="#e2e8f0" stroke="#334155" />
        <line x1="200" y1="40" x2="200" y2={top + crank} stroke="#334155" strokeWidth="3" />
        <text x="20" y="30" fontSize="11">двигун (збудник)</text>
        <polyline points={pts} fill="none" stroke="#334155" strokeWidth="2" />
        <rect x="182" y={yEnd} width="36" height="30" rx="3" fill="#b45309" stroke="#111" />
        <rect x="250" y="35" width="30" height="300" fill="#fde68a" stroke="#334155" />
        {Array.from({ length: 31 }, (_, i) => i - 15).map((cm) => (
          <g key={cm}>
            <line x1="250" x2={250 + (cm % 5 === 0 ? 14 : 7)} y1={195 + cm * S} y2={195 + cm * S} stroke="#111" strokeWidth="0.6" />
            {cm % 5 === 0 && <text x="284" y={195 + cm * S + 4} fontSize="9">{cm}</text>}
          </g>
        ))}
        <line x1="216" x2="252" y1="195" y2="195" stroke="#dc2626" strokeDasharray="3 3" />
        <text x="320" y="70" fontSize="12">Частота збудника: {fmt(nu)} Гц</text>
        <text x="320" y="90" fontSize="12">Затухання: {damp === "lo" ? "мале" : "велике"}</text>
        <text x="320" y="120" fontSize="11" fill="#475569">Амплітуду (у см) відлічуйте</text>
        <text x="320" y="135" fontSize="11" fill="#475569">від червоної лінії рівноваги</text>
      </svg>
      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <Slider label="Частота збудника:" value={nu} min={0.3} max={1.8} step={0.05} onChange={setNu} show={`${fmt(nu)} Гц`} />
        <Pick label="Затухання:" value={damp} onChange={setDamp} options={[{ v: "lo", t: "мале" }, { v: "hi", t: "велике" }]} />
        <div className="flex flex-wrap gap-2">
          <ModelButton onClick={() => setOn(true)} disabled={on}>Увімкнути двигун</ModelButton>
          <ModelButton onClick={() => setOn(false)} disabled={!on}>Вимкнути</ModelButton>
        </div>
        <p className="text-sm text-muted-foreground">Після зміни частоти зачекайте кілька секунд, поки амплітуда встановиться. Власну частоту визначте за вільними коливаннями з вимкненим двигуном: відхиліть тягарець кнопкою нижче.</p>
        <FreeOsc nu0={nu0} />
      </div>
    </div>
  );
}

function FreeOsc({ nu0 }: { nu0: number }) {
  const [t0, setT0] = useState<number | null>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (t0 === null) return;
    const id = setInterval(() => setN(Math.floor(((performance.now() - t0) / 1000) * nu0)), 50);
    return () => clearInterval(id);
  }, [t0, nu0]);
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <ModelButton onClick={() => { setT0(performance.now()); setN(0); }}>Вільні коливання</ModelButton>
      {t0 !== null && (
        <span>
          Повних коливань: <b>{n}</b>{n >= 10 && <> · 10 коливань тривали {fmt(10 / nu0 * (1 + jitter(3, 0.004)))} с</>}
        </span>
      )}
    </div>
  );
}
