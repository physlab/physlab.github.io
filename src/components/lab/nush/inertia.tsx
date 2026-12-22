import { useEffect, useRef, useState, type ReactNode } from "react";
import { LabForm, StudentBlock, Answer, Cell } from "../lab-form";
import { Section } from "../lab-shell";
import { Formula } from "@/components/formula";
import { Hint } from "../hint";
import { Conclusion, DataTable, Display, ExpIntro, ModelButton, PhotoSection, Pick, fmt, jitter, type NVariant } from "./kit";

/* НУШ 10 клас, № 13 «Вимірювання моменту інерції тіла обертання» */

export function InertiaBlank({ variant, media, sheetName }: { variant: NVariant; media?: ReactNode; sheetName: string }) {
  const model = variant === "model";
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />
      <Section title="Теоретичні відомості">
        <p>
          Тіло обертання (диск, кільце) закріплене на горизонтальній осі радіусом <i>r</i>. На вісь намотано нитку, до кінця
          якої підвішено тягарець масою <i>m</i>. Тягарець, опускаючись з висоти <i>h</i> за час <i>t</i>, рухається рівноприскорено:
        </p>
        <Formula math="a=\dfrac{2h}{t^2}" />
        <p>За другим законом Ньютона для тягарця і основним рівнянням динаміки обертального руху для тіла:</p>
        <Formula math="I=mr^2\left(\dfrac{g}{a}-1\right)" />
        <p>Теоретичне значення моменту інерції суцільного диска і товстого кільця (з внутрішнім радіусом <i>R</i><sub>1</sub>):</p>
        <Formula math="I_т=\tfrac12 MR^2;\qquad I_т=\tfrac12 M\left(R^2+R_1^2\right)" />
      </Section>
      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          <li>Запишіть масу <i>M</i> і радіус <i>R</i> тіла обертання, радіус осі <i>r</i>.</li>
          <li>Намотайте нитку на вісь так, щоб тягарець піднявся на висоту <i>h</i> над підлогою (столом); виміряйте <i>h</i>.</li>
          <li>{model ? "Натисніть «Відпустити»: електронний секундомір запуститься і зупиниться, коли тягарець торкнеться підлоги." : "Відпустіть тягарець і одночасно запустіть секундомір; зупиніть його в момент удару тягарця об підлогу."}</li>
          <li>Повторіть дослід тричі для кожного з двох тягарців (різної маси).</li>
          <li>{model ? "Виберіть інше тіло (кільце) і повторіть досліди." : "Якщо є друге тіло обертання (кільце, диск з тягарцями), повторіть досліди з ним."}</li>
        </ol>
        <p>Параметри: <i>M</i> = <Cell id="M" type="number" /> кг, <i>R</i> = <Cell id="R" type="number" /> м, <i>r</i> = <Cell id="r" type="number" /> м, <i>h</i> = <Cell id="h" type="number" /> м</p>
        <DataTable
          cols={[
            { id: "m", text: "Маса тягарця m, кг", label: <>Маса тягарця <i>m</i>, кг</> },
            { id: "t", text: "Час t, с", label: <>Час <i>t</i>, с</> },
            { id: "a", text: "Прискорення a, м/с²", label: <>Прискорення <i>a</i>, м/с²</> },
            { id: "I", text: "Момент інерції I, кг·м²", label: <>Момент інерції <i>I</i>, кг·м²</> },
          ]}
          rows={6}
          rowHead="Дослід"
        />
      </Section>
      <Section title="Опрацювання результатів експерименту">
        <p>1. Для кожного досліду обчисліть прискорення тягарця і момент інерції тіла (див. формули вище). Запишіть розрахунок для досліду 1:</p>
        <Answer id="c1" rows={3} />
        <p>2. Обчисліть середнє значення моменту інерції <i>I</i><sub>сер</sub>:</p>
        <Answer id="c2" rows={2} />
        <p>3. Обчисліть теоретичне значення <i>I</i><sub>т</sub> і відносну похибку:</p>
        <Formula math="\varepsilon=\left|1-\dfrac{I_{сер}}{I_т}\right|\cdot100\,\%" />
        <Answer id="c3" rows={3} />
        <Hint title="Перевірте себе">
          <p>Для диска масою 1 кг і радіусом 10 см <i>I</i><sub>т</sub> = 0,005 кг·м². Прискорення тягарця дуже мале (сотні частки м/с²), тому час падіння — кілька секунд; якщо <i>I</i> вийшов від’ємним, перевірте, чи не переплутали <i>h</i> і <i>t</i>.</p>
        </Hint>
        <p>4. Чи залежить виміряний момент інерції від маси тягарця? Поясніть.</p>
        <Answer id="c4" rows={3} />
      </Section>
      <PhotoSection variant={variant} />
      <Conclusion items={["який фізичний зміст має момент інерції і як ви його вимірювали;", "як збігаються виміряне й теоретичне значення моменту інерції;", "основні причини похибки (тертя в осі, маса нитки, реакція при вимірюванні часу)."]} />
    </LabForm>
  );
}

/* ---------- Модель: тіло на осі, нитка, тягарець, електронний секундомір ---------- */

const G = 9.81;
const BODIES = {
  disk: { t: "Суцільний диск", M: 1.2, R: 0.1, I: 0.5 * 1.2 * 0.01 },
  ring: { t: "Кільце", M: 0.8, R: 0.1, I: 0.8 * (0.1 ** 2 + 0.085 ** 2) / 2 },
} as const;

export function InertiaBench() {
  const [body, setBody] = useState<keyof typeof BODIES>("disk");
  const [m, setM] = useState(0.1);
  const [run, setRun] = useState(0);
  const [y, setY] = useState(0); // пройдений шлях, м
  const [time, setTime] = useState<number | null>(null);
  const [falling, setFalling] = useState(false);
  const raf = useRef(0);
  const r = 0.012, h = 0.8;
  const B = BODIES[body];
  const fr = 0.0005; // момент сил тертя, Н·м
  const a = Math.max(0.001, (m * G * r - fr) / (B.I / r + m * r)) * (1 + jitter(run, 0.01)); // з урахуванням тертя
  const tFall = Math.sqrt((2 * h) / a);

  useEffect(() => {
    if (!falling) return;
    const t0 = performance.now();
    const speed = 4; // прискорене відтворення
    const tick = (now: number) => {
      const t = ((now - t0) / 1000) * speed;
      if (t >= tFall) {
        setY(h); setFalling(false); setTime(tFall + jitter(run + 7, 0.02));
        return;
      }
      setY((a * t * t) / 2);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [falling, a, tFall, run]);

  const S = 280; // px/м
  const cx = 160, cy = 90;
  const ang = (y / r) * (180 / Math.PI);
  const wy = cy + 20 + y * S;
  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 560 420" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif" aria-label={`${B.t} на осі, тягарець ${m * 1000} г`}>
        <rect width="560" height="420" rx="12" fill="#fff" stroke="#94a3b8" />
        <rect x="150" y="14" width="20" height="16" fill="#64748b" /><line x1="160" y1="30" x2="160" y2="90" stroke="#64748b" strokeWidth="6" />
        <g transform={`rotate(${ang} ${cx} ${cy})`}>
          {body === "disk" ? (
            <circle cx={cx} cy={cy} r={60} fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
          ) : (
            <circle cx={cx} cy={cy} r={56} fill="none" stroke="#94a3b8" strokeWidth="8" />
          )}
          <line x1={cx} y1={cy - 60} x2={cx} y2={cy + 60} stroke="#334155" strokeWidth="1.5" />
        </g>
        <circle cx={cx} cy={cy} r={8} fill="#475569" />
        <line x1={cx + 8} y1={cy} x2={cx + 8} y2={wy} stroke="#111827" />
        <rect x={cx + 8 - 12} y={wy} width="24" height={10 + m * 80} fill="#b45309" stroke="#111827" />
        <text x={cx + 8 + 16} y={wy + 12} fontSize="11">{Math.round(m * 1000)} г</text>
        <rect x="0" y={cy + 20 + h * S + 10 + m * 80} width="560" height="4" fill="#64748b" />
        <line x1="290" x2="290" y1={cy + 20} y2={cy + 20 + h * S} stroke="#2563eb" />
        <text x="298" y={cy + 20 + (h * S) / 2} fontSize="12" fill="#2563eb">h = 0,80 м</text>
        <text x="330" y="40" fontSize="12">{B.t}</text>
        <text x="330" y="56" fontSize="12">M = {fmt(B.M, 1)} кг, R = 10 см</text>
        <text x="330" y="72" fontSize="12">Радіус осі r = 1,2 см</text>
        {body === "ring" && <text x="330" y="88" fontSize="12">Внутрішній радіус R₁ = 8,5 см</text>}
      </svg>
      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <Pick label="Тіло:" value={body} disabled={falling} onChange={(v) => { setBody(v); setY(0); setTime(null); }} options={[{ v: "disk", t: "диск" }, { v: "ring", t: "кільце" }]} />
        <Pick label="Тягарець:" value={m} disabled={falling} onChange={(v) => { setM(v); setY(0); setTime(null); }} options={[{ v: 0.1, t: "100 г" }, { v: 0.15, t: "150 г" }, { v: 0.2, t: "200 г" }]} />
        <div className="flex flex-wrap items-center gap-2">
          <ModelButton onClick={() => { setRun((x) => x + 1); setY(0); setTime(null); setFalling(true); }} disabled={falling}>Відпустити</ModelButton>
          <ModelButton onClick={() => { setY(0); setTime(null); }} disabled={falling}>Намотати нитку знову</ModelButton>
          <Display label="t" value={time === null ? (falling ? "…" : "0,00") : fmt(time)} unit="с" />
        </div>
        <p className="text-sm text-muted-foreground">Падіння відтворюється вчетверо швидше, а секундомір показує справжній час.</p>
      </div>
    </div>
  );
}
