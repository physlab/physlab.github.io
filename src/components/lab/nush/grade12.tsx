import { useState, type ReactNode } from "react";
import { LabForm, StudentBlock, Answer, Cell } from "../lab-form";
import { Section } from "../lab-shell";
import { Formula } from "@/components/formula";
import { Hint } from "../hint";
import { GraphTask } from "../graph-task";
import { XYChart } from "../xy-chart";
import { Conclusion, DataTable, Display, ExpIntro, ModelButton, PhotoSection, Pick, Slider, col, fmt, jitter, type NVariant } from "./kit";

/* НУШ 12 клас: № 1 змінний струм, № 3 трансформатор, № 7 інтерференція і дифракція, № 9 кільця Ньютона, № 10 поляризація */

export function AcCircuitBlank({ variant, media, sheetName }: { variant: NVariant; media?: ReactNode; sheetName: string }) {
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />
      <Section title="Теоретичні відомості">
        <p>У колі змінного струму частотою ν кожен елемент чинить опір:</p>
        <Formula math="R=\dfrac{U_R}{I};\qquad X_L=\dfrac{U_L}{I}=2\pi\nu L;\qquad X_C=\dfrac{U_C}{I}=\dfrac{1}{2\pi\nu C}" />
        <p>Повний опір послідовного <i>RLC</i>-кола і закон Ома:</p>
        <Formula math="Z=\sqrt{R^2+(X_L-X_C)^2},\qquad I=\dfrac{U}{Z}" />
        <p>Діючі напруги на елементах не додаються арифметично: <i>U</i> ≠ <i>U<sub>R</sub></i> + <i>U<sub>L</sub></i> + <i>U<sub>C</sub></i>, бо коливання напруг зсунуті за фазою.</p>
      </Section>
      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          <li>{variant === "phet" ? "Складіть у симуляції коло з джерелом змінного струму, резистором, котушкою, конденсатором і амперметром." : "Складіть коло: джерело змінної напруги (генератор), амперметр змінного струму, резистор, котушка і конденсатор послідовно."}</li>
          <li>Виміряйте діючу силу струму <i>I</i>, напругу джерела <i>U</i> і напруги на кожному елементі.</li>
          <li>Повторіть вимірювання для іншої частоти.</li>
        </ol>
        <DataTable
          rows={2}
          cols={[
            { id: "nu", text: "Частота ν, Гц", label: <>ν, Гц</> },
            { id: "I", text: "Сила струму I, А", label: <><i>I</i>, А</> },
            { id: "U", text: "U, В", label: <><i>U</i>, В</> },
            { id: "UR", text: "U_R, В", label: <><i>U<sub>R</sub></i>, В</> },
            { id: "UL", text: "U_L, В", label: <><i>U<sub>L</sub></i>, В</> },
            { id: "UC", text: "U_C, В", label: <><i>U<sub>C</sub></i>, В</> },
          ]}
        />
      </Section>
      <Section title="Опрацювання результатів експерименту">
        <p>1. Для кожної частоти обчисліть <i>R</i>, <i>X<sub>L</sub></i>, <i>X<sub>C</sub></i>, повний опір <i>Z</i> = <i>U</i>/<i>I</i> і <i>Z</i> за формулою:</p>
        <Answer id="c1" rows={5} />
        <p>2. Обчисліть індуктивність котушки <i>L</i> і ємність конденсатора <i>C</i>:</p>
        <Answer id="c2" rows={3} />
        <p>3. Як змінилися <i>X<sub>L</sub></i> і <i>X<sub>C</sub></i> зі зміною частоти? Перевірте, що <i>U</i><sup>2</sup> ≈ <i>U<sub>R</sub></i><sup>2</sup> + (<i>U<sub>L</sub></i> − <i>U<sub>C</sub></i>)<sup>2</sup>.</p>
        <Answer id="c3" rows={3} />
        <Hint title="Перевірте себе">
          <p>Котушка 0,1 Гн за 50 Гц має опір близько 31 Ом, конденсатор 100 мкФ — близько 32 Ом. Якщо <i>X<sub>L</sub></i> ≈ <i>X<sub>C</sub></i>, коло близьке до резонансу і струм найбільший.</p>
        </Hint>
      </Section>
      <PhotoSection variant={variant} />
      <Conclusion items={["як залежать індуктивний і ємнісний опори від частоти;", "чи виконується закон Ома для кола змінного струму;", "причини похибки (активний опір котушки, класи точності приладів)."]} />
    </LabForm>
  );
}

export function TransformerBlank({ variant, media, sheetName }: { variant: NVariant; media?: ReactNode; sheetName: string }) {
  const phet = variant === "phet";
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />
      <Section title="Теоретичні відомості">
        <p>Трансформатор складається з двох котушок на спільному осерді. Коефіцієнт трансформації:</p>
        <Formula math="k=\dfrac{U_1}{U_2}\approx\dfrac{N_1}{N_2}" />
        <p>ККД трансформатора — відношення корисної потужності (у вторинному колі) до споживаної:</p>
        <Formula math="\eta=\dfrac{U_2I_2}{U_1I_1}\cdot100\,\%" />
      </Section>
      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        {phet ? (
          <ol className="list-decimal space-y-1 pl-5">
            <li>Відкрийте екран «Трансформатор». Увімкніть джерело змінного струму і лампочку у вторинній котушці.</li>
            <li>Змінюйте кількість витків вторинної котушки та відстань між котушками; спостерігайте яскравість лампочки і показ вольтметра.</li>
            <li>Запишіть у таблицю кількості витків і покази (за наявності); опишіть спостереження.</li>
          </ol>
        ) : (
          <ol className="list-decimal space-y-1 pl-5">
            <li>Зберіть трансформатор: первинна котушка <i>N</i><sub>1</sub> підключена до джерела змінної напруги через амперметр; вторинна <i>N</i><sub>2</sub> — до вольтметра.</li>
            <li>Режим холостого ходу: виміряйте <i>U</i><sub>1</sub> і <i>U</i><sub>2</sub> без навантаження.</li>
            <li>Підключіть навантаження (резистор чи лампу) з амперметром. Виміряйте <i>U</i><sub>1</sub>, <i>I</i><sub>1</sub>, <i>U</i><sub>2</sub>, <i>I</i><sub>2</sub>.</li>
            <li>Повторіть для іншої пари котушок.</li>
          </ol>
        )}
        <DataTable
          rows={4}
          rowHead="Дослід"
          rowLabels={["1 (холостий хід)", "2 (з навантаженням)", "3 (холостий хід)", "4 (з навантаженням)"]}
          cols={[
            { id: "N1", text: "N₁", label: <><i>N</i><sub>1</sub></> },
            { id: "N2", text: "N₂", label: <><i>N</i><sub>2</sub></> },
            { id: "U1", text: "U₁, В", label: <><i>U</i><sub>1</sub>, В</> },
            { id: "I1", text: "I₁, А", label: <><i>I</i><sub>1</sub>, А</> },
            { id: "U2", text: "U₂, В", label: <><i>U</i><sub>2</sub>, В</> },
            { id: "I2", text: "I₂, А", label: <><i>I</i><sub>2</sub>, А</> },
          ]}
        />
      </Section>
      <Section title="Опрацювання результатів експерименту">
        <p>1. Для дослідів холостого ходу обчисліть коефіцієнт трансформації <i>k</i> = <i>U</i><sub>1</sub>/<i>U</i><sub>2</sub> і порівняйте з <i>N</i><sub>1</sub>/<i>N</i><sub>2</sub>:</p>
        <Answer id="c1" rows={3} />
        <p>2. Для дослідів з навантаженням обчисліть ККД трансформатора:</p>
        <Answer id="c2" rows={3} />
        <p>3. Чому під навантаженням <i>U</i><sub>2</sub> трохи менша, ніж на холостому ходу?</p>
        <Answer id="c3" rows={3} />
      </Section>
      <PhotoSection variant={variant} />
      <Conclusion items={["як напруга на вторинній котушці залежить від кількості витків;", "яким виявився ККД трансформатора і чим зумовлені втрати енергії;", "де застосовують підвищувальні та знижувальні трансформатори."]} />
    </LabForm>
  );
}

export function InterferenceBlank({ variant, media, sheetName }: { variant: NVariant; media?: ReactNode; sheetName: string }) {
  const phet = variant === "phet";
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />
      <Section title="Теоретичні відомості">
        <p>
          <b>Інтерференція</b> — додавання когерентних хвиль, унаслідок якого виникають стійкі максимуми і мінімуми інтенсивності.
          <b> Дифракція</b> — огинання хвилями перешкод. За двома щілинами відстань між сусідніми світлими смугами на екрані
        </p>
        <Formula math="\Delta x=\dfrac{\lambda L}{d}" />
        <p>де <i>d</i> — відстань між щілинами, <i>L</i> — відстань до екрана. Для однієї щілини завширшки <i>b</i> ширина центрального максимуму — 2λ<i>L</i>/<i>b</i>.</p>
      </Section>
      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        {phet ? (
          <ol className="list-decimal space-y-1 pl-5">
            <li>Відкрийте екран «Щілини» («Slits»), виберіть джерело світла (лазер), увімкніть екран і графік інтенсивності.</li>
            <li>Спостерігайте картину від однієї й двох щілин. Змінюйте ширину щілин, відстань між ними та колір (довжину хвилі).</li>
            <li>Рулеткою виміряйте відстань між смугами для трьох різних умов.</li>
          </ol>
        ) : (
          <ol className="list-decimal space-y-1 pl-5">
            <li>Спрямуйте промінь лазера {variant === "model" ? "" : "(не дивіться в промінь!) "}на перешкоду: одну щілину, дві щілини, тонку нитку (волосину), дифракційну ґратку.</li>
            <li>Замалюйте або сфотографуйте картини на екрані; зверніть увагу на відмінності.</li>
            <li>Для двох щілин виміряйте відстань між кількома світлими смугами й обчисліть Δ<i>x</i>; виміряйте <i>L</i>.</li>
            <li>Повторіть для іншого кольору лазера або іншої відстані до екрана.</li>
          </ol>
        )}
        <DataTable
          rows={3}
          cols={[
            { id: "lam", text: "Колір / λ, нм", label: <>λ, нм</> },
            { id: "d", text: "Відстань між щілинами d, мм", label: <><i>d</i>, мм</> },
            { id: "L", text: "Відстань до екрана L, м", label: <><i>L</i>, м</> },
            { id: "dx", text: "Відстань між смугами Δx, мм", label: <>Δ<i>x</i>, мм</> },
            { id: "lc", text: "λ обчислена, нм", label: <>λ = Δ<i>x</i>·<i>d</i>/<i>L</i>, нм</> },
          ]}
        />
        <p>Опишіть картини, які ви спостерігали від різних перешкод:</p>
        <Answer id="obs" rows={4} />
      </Section>
      <Section title="Опрацювання результатів експерименту">
        <p>1. Обчисліть довжину хвилі за виміряною відстанню між смугами та порівняйте з паспортною:</p>
        <Answer id="c1" rows={3} />
        <p>2. Як змінюється інтерференційна картина зі збільшенням <i>d</i>, <i>L</i>, λ?</p>
        <Answer id="c2" rows={3} />
        <Hint title="Перевірте себе">
          <p>Для червоного лазера (650 нм), щілин на відстані 0,25 мм і екрана на 2 м смуги розташовані через ≈ 5,2 мм. Вимірюйте відстань між 5–10 смугами і ділите на їх кількість проміжків — так точніше.</p>
        </Hint>
      </Section>
      <PhotoSection variant={variant} />
      <Conclusion items={["які явища ви спостерігали і чим відрізнялися картини від різних перешкод;", "як відстань між смугами залежить від довжини хвилі, d і L;", "що підтверджує хвильову природу світла."]} />
    </LabForm>
  );
}

export function NewtonRingsBlank({ variant, media, sheetName }: { variant: NVariant; media?: ReactNode; sheetName: string }) {
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />
      <Section title="Теоретичні відомості">
        <p>
          Кільця Ньютона — інтерференційна картина в тонкому повітряному прошарку між плоскою пластинкою і опуклою лінзою з великим
          радіусом кривизни <i>R</i>. У відбитому світлі радіус <i>k</i>-го темного кільця
        </p>
        <Formula math="r_k=\sqrt{kR\lambda}\quad\Rightarrow\quad r_k^2=R\lambda\cdot k" />
        <p>Отже, графік <i>r</i><sup>2</sup>(<i>k</i>) — пряма з кутовим коефіцієнтом <i>R</i>λ.</p>
      </Section>
      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          <li>{variant === "model" ? "Виберіть світлофільтр." : "Освітіть прилад «Кільця Ньютона» монохроматичним світлом (через світлофільтр), розгляньте кільця в мікроскоп або лупу зі шкалою."}</li>
          <li>Наведіть візир на центр картини, потім послідовно — на темні кільця 1–6; за шкалою визначте їх радіуси.</li>
          <li>{variant === "model" ? "Повторіть для іншого світлофільтра." : "Повторіть з іншим світлофільтром."}</li>
        </ol>
        <p>Радіус кривизни лінзи <i>R</i> = <Cell id="Rl" type="number" /> м (для визначення λ); довжина хвилі фільтра λ<sub>1</sub> = <Cell id="lam1" type="number" /> нм</p>
        <DataTable
          rows={6}
          rowHead="Номер кільця k"
          cols={[
            { id: "r", text: "Радіус r, мм (фільтр 1)", label: <><i>r</i>, мм (фільтр 1)</> },
            { id: "r2", text: "r², мм² (фільтр 1)", label: <><i>r</i><sup>2</sup>, мм² (фільтр 1)</> },
            { id: "s", text: "Радіус r, мм (фільтр 2)", label: <><i>r</i>, мм (фільтр 2)</> },
            { id: "s2", text: "r², мм² (фільтр 2)", label: <><i>r</i><sup>2</sup>, мм² (фільтр 2)</> },
          ]}
        />
        <div className="hidden" data-html2canvas-ignore aria-hidden>{col("k", 6).map((id, i) => <input key={id} id={id} defaultValue={i + 1} readOnly />)}</div>
      </Section>
      <Section title="Опрацювання результатів експерименту">
        <p>1. Обчисліть квадрати радіусів і побудуйте графік <i>r</i><sup>2</sup>(<i>k</i>) для фільтра 1.</p>
        <GraphTask id="graph_r2_k" x={{ label: "Номер кільця k", min: 0, max: 7 }} y={{ label: "r², мм²", min: 0, max: 4 }}>
          <XYChart xIds={col("k", 6)} yIds={col("r2", 6)} xLabel="Номер кільця k" yLabel="r², мм²" />
        </GraphTask>
        <p>2. За кутовим коефіцієнтом графіка (<i>R</i>λ) обчисліть радіус кривизни лінзи для фільтра 1 (λ<sub>1</sub> відома):</p>
        <Answer id="c1" rows={3} />
        <p>3. За даними для фільтра 2 визначте його довжину хвилі λ<sub>2</sub>:</p>
        <Answer id="c2" rows={3} />
        <Hint title="Перевірте себе">
          <p>Для лінзи з <i>R</i> = 1 м і червоного світла (650 нм) радіус першого темного кільця ≈ 0,81 мм, шостого — ≈ 1,97 мм. Пам’ятайте: 1 мм² = 10⁻⁶ м².</p>
        </Hint>
      </Section>
      <PhotoSection variant={variant} />
      <Conclusion items={["чому виникають кільця Ньютона і чому вони кольорові в білому світлі;", "яким виявився радіус кривизни лінзи і довжина хвилі другого фільтра;", "причини похибки (визначення центра, товщина кілець, пил між лінзою і пластинкою)."]} />
    </LabForm>
  );
}

export function PolarizationBlank({ variant, media, sheetName }: { variant: NVariant; media?: ReactNode; sheetName: string }) {
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />
      <Section title="Теоретичні відомості">
        <p>
          Світло — поперечна хвиля. Поляризатор пропускає коливання лише в одній площині. Якщо поляризоване світло проходить через
          другий поляроїд (аналізатор), повернутий на кут φ, інтенсивність світла змінюється за законом Малюса:
        </p>
        <Formula math="I=I_0\cos^2\varphi" />
      </Section>
      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          <li>Подивіться крізь один поляроїд на джерело світла, повертаючи його. Потім — на екран телефона чи ноутбука, на відблиск від скла. Опишіть спостереження.</li>
          <li>Розмістіть на одній осі джерело, поляризатор, аналізатор і фотодатчик (люксметр).</li>
          <li>Повертаючи аналізатор через 15° від 0° до 180°, записуйте освітленість <i>E</i> (вона пропорційна інтенсивності).</li>
        </ol>
        <p>Спостереження з одним поляроїдом:</p>
        <Answer id="obs" rows={3} />
        <DataTable
          rows={13}
          cols={[
            { id: "phi", text: "Кут φ, °", label: <>Кут φ, °</> },
            { id: "E", text: "Освітленість E, лк", label: <>Освітленість <i>E</i>, лк</> },
            { id: "cos", text: "cos²φ", label: <>cos²φ</> },
          ]}
        />
      </Section>
      <Section title="Опрацювання результатів експерименту">
        <p>1. Обчисліть cos²φ і побудуйте графік залежності <i>E</i>(cos²φ).</p>
        <GraphTask id="graph_E_cos2" x={{ label: "cos²φ", min: 0, max: 1 }} y={{ label: "Освітленість E, лк", min: 0, max: 500 }}>
          <XYChart xIds={col("cos", 13)} yIds={col("E", 13)} xLabel="cos²φ" yLabel="Освітленість E, лк" />
        </GraphTask>
        <p>2. Чи є графік прямою, що проходить через початок координат? Що це означає?</p>
        <Answer id="c1" rows={3} />
        <p>3. Чому за φ = 90° освітленість не дорівнює точно нулю?</p>
        <Answer id="c2" rows={2} />
      </Section>
      <PhotoSection variant={variant} />
      <Conclusion items={["що доводить явище поляризації про природу світла;", "чи підтвердився закон Малюса;", "де застосовують поляризоване світло."]} />
    </LabForm>
  );
}

/* ================= Моделі ================= */

export { AcCircuitBench, TransformerBench } from "./elec-benches12";

const LASERS = { red: { t: "червоний 650 нм", lam: 650e-9, c: "#ef4444" }, green: { t: "зелений 532 нм", lam: 532e-9, c: "#22c55e" }, blue: { t: "синій 450 нм", lam: 450e-9, c: "#3b82f6" } } as const;
type Obj = "slit" | "double" | "thread" | "grating";

export function InterferenceBench() {
  const [laser, setLaser] = useState<keyof typeof LASERS>("red");
  const [obj, setObj] = useState<Obj>("double");
  const [d, setD] = useState(0.25e-3);
  const [L, setL] = useState(2);
  const b = 0.06e-3; // ширина щілини
  const lam = LASERS[laser].lam;
  const W = 520, mmPerPx = 0.2; // екран ±52 мм
  const I = (xmm: number) => {
    const th = xmm / 1000 / L;
    const sinc = (z: number) => (Math.abs(z) < 1e-9 ? 1 : Math.sin(z) / z);
    const beta = (Math.PI * b * th) / lam;
    if (obj === "slit") { const bb = (Math.PI * 0.12e-3 * th) / lam; return sinc(bb) ** 2; }
    if (obj === "thread") { const bb = (Math.PI * 0.1e-3 * th) / lam; return Math.min(1, sinc(bb) ** 2 * 0.9 + (Math.abs(xmm) < 0.6 ? 0.3 : 0)); }
    const a = (Math.PI * d * th) / lam;
    if (obj === "double") return sinc(beta) ** 2 * Math.cos(a) ** 2;
    const n = 6, g = (Math.PI * 0.01e-3 * th) / lam; // ґратка 100 штр/мм
    const s = Math.sin(n * g) / (n * Math.sin(g) || 1);
    return Math.abs(Math.sin(g)) < 1e-6 ? 1 : (s * s) * sinc((Math.PI * 0.004e-3 * th) / lam) ** 2;
  };
  const cols = Array.from({ length: W }, (_, i) => I((i - W / 2) * mmPerPx));
  return (
    <div className="w-full max-w-2xl">
      <svg viewBox={`0 0 ${W + 40} 200`} className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif" aria-label="Картина на екрані">
        <rect width={W + 40} height="200" rx="12" fill="#0f172a" />
        {cols.map((v, i) => (v > 0.02 ? <rect key={i} x={20 + i} y="30" width="1.2" height="90" fill={LASERS[laser].c} opacity={Math.min(1, v * 1.15)} /> : null))}
        {Array.from({ length: 51 }, (_, i) => i * 2 - 50).map((mm) => (
          <g key={mm}>
            <line x1={20 + W / 2 + mm / mmPerPx} x2={20 + W / 2 + mm / mmPerPx} y1="130" y2={mm % 10 === 0 ? 146 : 138} stroke="#e2e8f0" strokeWidth="0.7" />
            {mm % 10 === 0 && <text x={20 + W / 2 + mm / mmPerPx} y="160" fontSize="10" fill="#e2e8f0" textAnchor="middle">{mm}</text>}
          </g>
        ))}
        <text x="20" y="185" fontSize="11" fill="#e2e8f0">Шкала екрана в міліметрах · L = {fmt(L, 1)} м</text>
      </svg>
      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <Pick label="Лазер:" value={laser} onChange={setLaser} options={Object.entries(LASERS).map(([v, o]) => ({ v: v as keyof typeof LASERS, t: o.t }))} />
        <Pick label="Перешкода:" value={obj} onChange={setObj} options={[{ v: "slit", t: "одна щілина" }, { v: "double", t: "дві щілини" }, { v: "thread", t: "нитка" }, { v: "grating", t: "ґратка 100 штр/мм" }]} />
        {obj === "double" && <Pick label="Відстань між щілинами d:" value={d} onChange={setD} options={[{ v: 0.25e-3, t: "0,25 мм" }, { v: 0.5e-3, t: "0,50 мм" }]} />}
        <Slider label="Відстань до екрана L:" value={L} min={1} max={3} step={0.5} onChange={setL} show={`${fmt(L, 1)} м`} />
      </div>
    </div>
  );
}

const FILTERS = { red: { t: "червоний", lam: 650e-9, c: [239, 68, 68] }, green: { t: "зелений", lam: 546e-9, c: [34, 197, 94] }, yellow: { t: "жовтий (невідомий λ)", lam: 589e-9, c: [234, 179, 8] } } as const;

export function NewtonRingsBench() {
  const Rlens = 1.2; // м
  const [f, setF] = useState<keyof typeof FILTERS>("red");
  const [cross, setCross] = useState(0);
  const lam = FILTERS[f].lam;
  const S = 60; // px на мм
  const size = 320;
  const c = FILTERS[f].c;
  const rings = Array.from({ length: 160 }, (_, i) => {
    const r = (i / 160) * (size / 2); // px
    const rm = r / S / 1000; // м
    const delta = (rm * rm) / Rlens; // різниця ходу 2t
    const Iv = Math.sin((Math.PI * delta) / lam) ** 2; // темна пляма в центрі
    return { r, Iv };
  });
  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 520 360" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif" aria-label={`Кільця Ньютона, фільтр ${FILTERS[f].t}`}>
        <rect width="520" height="360" rx="12" fill="#0f172a" />
        <g>
          {rings.slice().reverse().map(({ r, Iv }) => (
            <circle key={r} cx="180" cy="180" r={Math.max(0.5, r)} fill={`rgb(${Math.round(c[0] * Iv)},${Math.round(c[1] * Iv)},${Math.round(c[2] * Iv)})`} />
          ))}
        </g>
        <line x1={180 + cross * S} x2={180 + cross * S} y1="20" y2="340" stroke="#f8fafc" strokeWidth="1" />
        {Array.from({ length: 51 }, (_, i) => i / 10 - 2.5).map((mm) => (
          <line key={mm} x1={180 + mm * S} x2={180 + mm * S} y1="335" y2={Math.round(mm * 10) % 5 === 0 ? 322 : 328} stroke="#f8fafc" strokeWidth="0.6" />
        ))}
        {[-2, -1, 0, 1, 2].map((mm) => <text key={mm} x={180 + mm * S} y="318" fontSize="9" fill="#f8fafc" textAnchor="middle">{mm}</text>)}
        <text x="360" y="60" fontSize="12" fill="#f8fafc">Візир: {fmt(cross, 2)} мм</text>
        <text x="360" y="80" fontSize="11" fill="#cbd5e1">від центра картини</text>
        <text x="360" y="110" fontSize="11" fill="#cbd5e1">Шкала: поділка 0,1 мм</text>
      </svg>
      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <Pick label="Світлофільтр:" value={f} onChange={setF} options={Object.entries(FILTERS).map(([v, o]) => ({ v: v as keyof typeof FILTERS, t: o.t }))} />
        <Slider label="Візир:" value={cross} min={0} max={2.6} step={0.01} onChange={setCross} show={`${fmt(cross, 2)} мм`} />
        <p className="text-sm text-muted-foreground">Наводьте вертикальну лінію візира на середину темних кілець праворуч від центра і зчитуйте відстань.</p>
      </div>
    </div>
  );
}

export function PolarizationBench() {
  const [phi, setPhi] = useState(0);
  const E0 = 480;
  const E = E0 * Math.cos((phi * Math.PI) / 180) ** 2 + 6 + jitter(phi, 3);
  return (
    <div className="w-full max-w-2xl">
      <svg viewBox="0 0 560 220" className="h-auto w-full" role="img" data-pdf-svg fontFamily="Arial, sans-serif" aria-label={`Поляризатор і аналізатор, кут ${phi}°`}>
        <rect width="560" height="220" rx="12" fill="#fff" stroke="#94a3b8" />
        <circle cx="50" cy="110" r="22" fill="#fde047" stroke="#111" />
        <line x1="72" x2="470" y1="110" y2="110" stroke="#facc15" strokeWidth={6} opacity="0.6" />
        {[{ x: 180, a: 0, t: "поляризатор" }, { x: 330, a: phi, t: `аналізатор, ${phi}°` }].map((p) => (
          <g key={p.t}>
            <circle cx={p.x} cy="110" r="48" fill="#e2e8f0" stroke="#334155" strokeWidth="3" opacity="0.9" />
            {Array.from({ length: 7 }, (_, i) => (i - 3) * 12).map((o) => (
              <line key={o} x1={p.x + o} x2={p.x + o} y1={110 - Math.sqrt(Math.max(0, 46 * 46 - o * o))} y2={110 + Math.sqrt(Math.max(0, 46 * 46 - o * o))} stroke="#64748b" transform={`rotate(${p.a} ${p.x} 110)`} />
            ))}
            <text x={p.x} y="185" fontSize="12" textAnchor="middle">{p.t}</text>
          </g>
        ))}
        <rect x="470" y="85" width="50" height="50" rx="6" fill="#334155" />
        <text x="495" y="155" fontSize="11" textAnchor="middle">люксметр</text>
      </svg>
      <div data-html2canvas-ignore className="mt-3 space-y-3">
        <Slider label="Кут повороту аналізатора φ:" value={phi} min={0} max={180} step={5} onChange={setPhi} show={`${phi}°`} />
        <Display label="E" value={String(Math.round(E))} unit="лк" />
      </div>
    </div>
  );
}
