import { useEffect, useRef, useState, type ReactNode } from "react";
import { LabForm, StudentBlock, Answer } from "../lab-form";
import { Section } from "../lab-shell";
import { Formula } from "@/components/formula";
import { Hint } from "../hint";
import { Conclusion, DataTable, Display, ExpIntro, ModelButton, PhotoSection, Pick, fmt, jitter, type NVariant } from "./kit";

/* НУШ 10 клас, № 14 «Дослідження пружних і непружних зіткнень» */

export function CollisionsBlank({ variant, media, sheetName }: { variant: NVariant; media?: ReactNode; sheetName: string }) {
  const phet = variant === "phet";
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />
      <Section title="Теоретичні відомості">
        <p>
          Два візки масами <i>m</i><sub>1</sub> і <i>m</i><sub>2</sub> зіштовхуються на горизонтальній доріжці. Другий візок до зіткнення
          нерухомий. Для замкненої системи виконується закон збереження імпульсу:
        </p>
        <Formula math="m_1v_1=m_1v_1'+m_2v_2'" />
        <p>
          Під час <b>пружного</b> зіткнення зберігається і кінетична енергія; під час <b>непружного</b> (візки зчіплюються й рухаються разом)
          частина кінетичної енергії перетворюється на внутрішню. Швидкість візка визначають за часом Δ<i>t</i> проходження прапорця
          завширшки <i>d</i> крізь оптичний датчик: <i>v</i> = <i>d</i>/Δ<i>t</i>.
        </p>
      </Section>
      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        {phet ? (
          <ol className="list-decimal space-y-1 pl-5">
            <li>Відкрийте екран «Одновимірний» («1D»). Увімкніть «Значення» та «Імпульс».</li>
            <li>Задайте масу першої кулі <i>m</i><sub>1</sub>, швидкість <i>v</i><sub>1</sub>; друга куля нерухома.</li>
            <li>Повзунок «Пружність» поставте на 100 % (пружне зіткнення). Запустіть і запишіть швидкості після зіткнення.</li>
            <li>Повторіть для пружності 0 % (непружне зіткнення) та для інших мас.</li>
          </ol>
        ) : (
          <ol className="list-decimal space-y-1 pl-5">
            <li>Зважте візки. Встановіть {variant === "model" ? "у моделі " : ""}тип зіткнення: пружне (пружинні буфери) або непружне (липучка, пластилін).</li>
            <li>Поставте візок 2 нерухомо між датчиками. Штовхніть візок 1.</li>
            <li>Запишіть час проходження прапорця (<i>d</i> = 5 см) крізь датчик 1 до зіткнення та крізь датчики після зіткнення.</li>
            <li>Обчисліть швидкості. Швидкість руху ліворуч записуйте зі знаком «−».</li>
            <li>Виконайте по два досліди для кожного типу зіткнення з різними масами візків.</li>
          </ol>
        )}
        <DataTable
          rowHead="Дослід"
          rows={4}
          cols={[
            { id: "m1", text: "m₁, кг", label: <><i>m</i><sub>1</sub>, кг</> },
            { id: "m2", text: "m₂, кг", label: <><i>m</i><sub>2</sub>, кг</> },
            { id: "v1", text: "v₁, м/с", label: <><i>v</i><sub>1</sub>, м/с</> },
            { id: "u1", text: "v₁′, м/с", label: <><i>v</i><sub>1</sub>′, м/с</> },
            { id: "u2", text: "v₂′, м/с", label: <><i>v</i><sub>2</sub>′, м/с</> },
            { id: "p", text: "p до, кг·м/с", label: <><i>p</i> до, кг·м/с</> },
            { id: "pp", text: "p після, кг·м/с", label: <><i>p</i>′ після, кг·м/с</> },
          ]}
          rowLabels={["1 (пружне)", "2 (пружне)", "3 (непружне)", "4 (непружне)"]}
        />
      </Section>
      <Section title="Опрацювання результатів експерименту">
        <p>1. Обчисліть імпульс системи до і після зіткнення в кожному досліді та відносну зміну імпульсу:</p>
        <Formula math="\varepsilon_p=\left|1-\dfrac{p'}{p}\right|\cdot100\,\%" />
        <Answer id="c1" rows={3} />
        <p>2. Обчисліть кінетичну енергію системи до і після зіткнення для досліду 1 і досліду 3:</p>
        <Formula math="E_к=\dfrac{m_1v_1^2}{2};\qquad E_к'=\dfrac{m_1v_1'^2}{2}+\dfrac{m_2v_2'^2}{2}" />
        <Answer id="c2" rows={4} />
        <p>3. Яка частка кінетичної енергії перетворилася на внутрішню під час непружного зіткнення? Порівняйте з теоретичним значенням <i>m</i><sub>2</sub>/(<i>m</i><sub>1</sub> + <i>m</i><sub>2</sub>).</p>
        <Answer id="c3" rows={3} />
        <Hint title="Перевірте себе">
          <p>Під час пружного зіткнення однакових візків перший зупиняється, а другий рухається з його швидкістю. Якщо імпульс після зіткнення більший, ніж до, — перевірте знаки швидкостей.</p>
        </Hint>
      </Section>
      <PhotoSection variant={variant} />
      <Conclusion items={["чи виконується закон збереження імпульсу в пружних і непружних зіткненнях;", "як змінюється кінетична енергія системи під час зіткнень різних типів;", "причини розбіжностей (тертя, неточність датчиків, неідеальна пружність)."]} />
    </LabForm>
  );
}

/* ---------- Модель: два візки, оптичні датчики ---------- */

const D = 0.05; // ширина прапорця, м

export function CollisionsBench() {
  const [kind, setKind] = useState<"el" | "in">("el");
  const [m1, setM1] = useState(0.5);
  const [m2, setM2] = useState(0.5);
  const [run, setRun] = useState(0);
  const [x, setX] = useState<[number, number]>([0.15, 0.7]);
  const [moving, setMoving] = useState(false);
  const [gates, setGates] = useState<{ t1?: number; t1b?: number; t2b?: number; dir1?: number }>({});
  const raf = useRef(0);

  const start = () => {
    const r = run + 1;
    setRun(r);
    const v1 = 0.45 * (1 + jitter(r, 0.08));
    const e = kind === "el" ? 0.96 : 0;
    const u1 = (m1 * v1 - m2 * e * v1) / (m1 + m2) * (1 + jitter(r + 3, 0.01));
    const u2 = (m1 * v1 * (1 + e)) / (m1 + m2) * (1 + jitter(r + 5, 0.01));
    setGates({ t1: D / v1 });
    setX([0.15, 0.7]);
    setMoving(true);
    const t0 = performance.now();
    let hit = -1;
    const xHit = 0.7 - 0.1; // візки завдовжки 0,1 м
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      const tc = (xHit - 0.15) / v1;
      if (t < tc) setX([0.15 + v1 * t, 0.7]);
      else {
        if (hit < 0) {
          hit = 1;
          setGates({ t1: D / v1, t1b: Math.abs(u1) > 0.005 ? D / Math.abs(u1) : undefined, t2b: D / u2, dir1: Math.sign(u1) });
        }
        const dt = t - tc;
        const a = xHit + u1 * dt, b = 0.7 + u2 * dt;
        setX([a, b]);
        if (b > 1.35 || dt > 6) { setMoving(false); return; }
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const S = 420, X0 = 40;
  const cart = (xm: number, m: number, color: string, n: number) => (
    <g>
      <rect x={X0 + xm * S - 42} y={170 - 20 - m * 20} width="42" height={20 + m * 20} rx="4" fill={color} stroke="#111827" />
      <rect x={X0 + xm * S - 26} y={170 - 40 - m * 20} width="10" height="20" fill="#111827" />
      <circle cx={X0 + xm * S - 32} cy="174" r="5" fill="#334155" />
      <circle cx={X0 + xm * S - 10} cy="174" r="5" fill="#334155" />
      <text x={X0 + xm * S - 21} y={165} fontSize="11" textAnchor="middle" fill="#fff">{n}</text>
    </g>
  );
  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 640 240" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif" aria-label="Два візки на доріжці з оптичними датчиками">
        <rect width="640" height="240" rx="12" fill="#fff" stroke="#94a3b8" />
        <rect x="20" y="179" width="600" height="8" fill="#94a3b8" />
        {[0.4, 0.85].map((g, i) => (
          <g key={g}>
            <rect x={X0 + g * S - 3} y="90" width="6" height="90" fill="#0f766e" />
            <text x={X0 + g * S} y="84" fontSize="11" textAnchor="middle">датчик {i + 1}</text>
          </g>
        ))}
        {cart(x[0], m1, "#2563eb", 1)}
        {cart(x[1], m2, "#dc2626", 2)}
        <text x="20" y="28" fontSize="12">{kind === "el" ? "Пружне зіткнення (пружинні буфери)" : "Непружне зіткнення (липучка)"} · ширина прапорця d = 5 см</text>
        <text x="20" y="48" fontSize="12">m₁ = {fmt(m1, 2)} кг, m₂ = {fmt(m2, 2)} кг</text>
      </svg>
      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <Pick label="Зіткнення:" value={kind} disabled={moving} onChange={setKind} options={[{ v: "el", t: "пружне" }, { v: "in", t: "непружне" }]} />
        <Pick label="m₁:" value={m1} disabled={moving} onChange={setM1} options={[{ v: 0.25, t: "0,25 кг" }, { v: 0.5, t: "0,50 кг" }, { v: 0.75, t: "0,75 кг" }]} />
        <Pick label="m₂:" value={m2} disabled={moving} onChange={setM2} options={[{ v: 0.25, t: "0,25 кг" }, { v: 0.5, t: "0,50 кг" }, { v: 0.75, t: "0,75 кг" }]} />
        <ModelButton onClick={start} disabled={moving}>Штовхнути візок 1</ModelButton>
        <div className="flex flex-wrap gap-2">
          <Display label="Δt₁ (до)" value={gates.t1 ? fmt(gates.t1, 3) : "—"} unit="с" />
          <Display label="Δt₁′ (після)" value={gates.t1b ? fmt(gates.t1b, 3) + (gates.dir1 && gates.dir1 < 0 ? " ←" : " →") : "—"} unit="с" />
          <Display label="Δt₂′ (після)" value={gates.t2b ? fmt(gates.t2b, 3) + " →" : "—"} unit="с" />
        </div>
        <p className="text-sm text-muted-foreground">Стрілка показує напрям руху візка після зіткнення. «—» — візок не пройшов крізь датчик (стоїть).</p>
      </div>
    </div>
  );
}
