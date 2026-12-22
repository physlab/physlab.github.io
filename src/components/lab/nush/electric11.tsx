import { useEffect, useRef, useState, type ReactNode } from "react";
import { LabForm, StudentBlock, Answer, Cell, ImageCanvas } from "../lab-form";
import { Section } from "../lab-shell";
import { Formula } from "@/components/formula";
import { Hint } from "../hint";
import { Conclusion, DataTable, Display, ExpIntro, ModelButton, PhotoSection, Pick, Slider, StopwatchPanel, fmt, useStopwatch, type NVariant } from "./kit";

/* НУШ 11 клас: № 8 «Вимірювання електроємності конденсатора», № 10 «…містка Уітстона», № 12 «…«чорної скриньки»» */

export function CapacitorBlank({ variant, media, sheetName }: { variant: NVariant; media?: ReactNode; sheetName: string }) {
  if (variant === "phet") return <CapacitorPhet media={media} sheetName={sheetName} />;
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />
      <Section title="Теоретичні відомості">
        <p>
          Заряджений до напруги <i>U</i><sub>0</sub> конденсатор розряджається через резистор опором <i>R</i>. Напруга на ньому зменшується
          за законом <Formula math="U=U_0\,e^{-t/(RC)}" />
          За час <i>t</i><sub>½</sub> напруга зменшується вдвічі: <i>t</i><sub>½</sub> = <i>RC</i>·ln 2, звідки
        </p>
        <Formula math="C=\dfrac{t_{1/2}}{R\ln 2}" />
        <p>Для перевірки: ємність паралельно з’єднаних конденсаторів <i>C</i> = <i>C</i><sub>1</sub> + <i>C</i><sub>2</sub>, послідовно — 1/<i>C</i> = 1/<i>C</i><sub>1</sub> + 1/<i>C</i><sub>2</sub>.</p>
      </Section>
      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          <li>Складіть коло: джерело — перемикач — конденсатор; паралельно до конденсатора — вольтметр і резистор <i>R</i> = 100 кОм.</li>
          <li>Зарядіть конденсатор (перемикач у положенні «Заряджання»), запишіть напругу <i>U</i><sub>0</sub>.</li>
          <li>Переведіть перемикач у положення «Розряджання» і одночасно запустіть секундомір. Зупиніть, коли напруга зменшиться вдвічі.</li>
          <li>Повторіть тричі для кожного конденсатора, а також для їх паралельного й послідовного з’єднань.</li>
        </ol>
        <p>Опір резистора <i>R</i> = <Cell id="R" type="number" /> Ом, <i>U</i><sub>0</sub> = <Cell id="U0" type="number" /> В</p>
        <DataTable
          rows={4}
          rowHead="Конденсатор"
          rowLabels={["C₁", "C₂", "C₁ ∥ C₂", "C₁ і C₂ послідовно"]}
          cols={[
            { id: "ta", text: "t½ (1), с", label: <><i>t</i><sub>½</sub> (1), с</> },
            { id: "tb", text: "t½ (2), с", label: <><i>t</i><sub>½</sub> (2), с</> },
            { id: "tc", text: "t½ (3), с", label: <><i>t</i><sub>½</sub> (3), с</> },
            { id: "ts", text: "t½ сер, с", label: <><i>t</i><sub>½ сер</sub>, с</> },
            { id: "C", text: "Ємність C, мкФ", label: <>Ємність <i>C</i>, мкФ</> },
          ]}
        />
      </Section>
      <Section title="Опрацювання результатів експерименту">
        <p>1. Обчисліть середній час і ємність для кожного рядка. Розрахунок для <i>C</i><sub>1</sub>:</p>
        <Answer id="c1" rows={3} />
        <p>2. Обчисліть теоретичні ємності паралельного і послідовного з’єднань за виміряними <i>C</i><sub>1</sub> і <i>C</i><sub>2</sub> та порівняйте з виміряними:</p>
        <Answer id="c2" rows={4} />
        <Hint title="Перевірте себе">
          <p>Для <i>R</i> = 100 кОм і <i>C</i> = 100 мкФ: <i>RC</i> = 10 с, <i>t</i><sub>½</sub> ≈ 6,9 с. Не забудьте перевести мікрофаради: 1 мкФ = 10⁻⁶ Ф.</p>
        </Hint>
      </Section>
      <PhotoSection variant={variant} />
      <Conclusion items={["яким методом ви вимірювали електроємність;", "чи підтвердилися формули для паралельного і послідовного з’єднань;", "причини похибки (опір вольтметра, час реакції, допуск номіналів)."]} />
    </LabForm>
  );
}

function CapacitorPhet({ media, sheetName }: { media?: ReactNode; sheetName: string }) {
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />
      <Section title="Теоретичні відомості">
        <p>Ємність плоского конденсатора залежить від площі пластин <i>S</i> і відстані між ними <i>d</i>:</p>
        <Formula math="C=\dfrac{\varepsilon_0\varepsilon S}{d},\qquad \varepsilon_0=8{,}85\cdot10^{-12}\ \text{Ф/м}" />
        <p>Заряд конденсатора <i>q</i> = <i>CU</i>, енергія <i>W</i> = <i>CU</i><sup>2</sup>/2.</p>
      </Section>
      <Section title="Експеримент">
        <ExpIntro variant="phet" media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          <li>Відкрийте екран «Ємність» («Capacitance»). Увімкніть показ ємності, заряду пластин і енергії.</li>
          <li>Не змінюючи площі пластин, установіть 5 різних відстаней <i>d</i> і запишіть ємність <i>C</i>.</li>
          <li>Для однієї відстані змініть напругу батареї й запишіть заряд <i>q</i> для трьох значень <i>U</i>.</li>
        </ol>
        <p>Площа пластин <i>S</i> = <Cell id="S" type="number" /> мм²</p>
        <DataTable
          rows={5}
          cols={[
            { id: "d", text: "Відстань d, мм", label: <>Відстань <i>d</i>, мм</> },
            { id: "C", text: "Ємність C, пФ (симуляція)", label: <>Ємність <i>C</i>, пФ (симуляція)</> },
            { id: "Ct", text: "Cт = ε₀S/d, пФ", label: <><i>C</i><sub>т</sub> = ε<sub>0</sub><i>S</i>/<i>d</i>, пФ</> },
          ]}
        />
        <DataTable
          idp="q_"
          rows={3}
          cols={[
            { id: "U", text: "Напруга U, В", label: <>Напруга <i>U</i>, В</> },
            { id: "q", text: "Заряд q, пКл", label: <>Заряд <i>q</i>, пКл</> },
            { id: "qU", text: "q/U, пФ", label: <><i>q</i>/<i>U</i>, пФ</> },
          ]}
        />
      </Section>
      <Section title="Опрацювання результатів експерименту">
        <p>1. Обчисліть теоретичні значення ємності та порівняйте з показами симуляції:</p>
        <Answer id="c1" rows={3} />
        <p>2. Як залежить ємність від відстані між пластинами? Чи залежить відношення <i>q</i>/<i>U</i> від напруги?</p>
        <Answer id="c2" rows={3} />
      </Section>
      <PhotoSection variant="phet" />
      <Conclusion items={["від чого залежить електроємність плоского конденсатора;", "чи залежить ємність від напруги і заряду;", "чим відрізняється симуляція від реального досліду."]} />
    </LabForm>
  );
}

export function WheatstoneBlank({ variant, media, sheetName }: { variant: NVariant; media?: ReactNode; sheetName: string }) {
  const phet = variant === "phet";
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />
      <Section title="Теоретичні відомості">
        <p>
          Місток Уітстона складається з відомого опору <i>R</i><sub>0</sub>, невідомого <i>R<sub>x</sub></i> і реохорда — однорідного дроту
          довжиною <i>l</i>, по якому ковзає контакт. Між точкою з’єднання опорів і контактом увімкнено гальванометр. Коли струм через
          гальванометр дорівнює нулю (місток зрівноважено):
        </p>
        <Formula math="\dfrac{R_x}{R_0}=\dfrac{l_1}{l_2}\quad\Rightarrow\quad R_x=R_0\,\dfrac{l_1}{l_2}" />
      </Section>
      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        {phet ? (
          <ol className="list-decimal space-y-1 pl-5">
            <li>Складіть місток із чотирьох резисторів: <i>R</i><sub>1</sub>, <i>R</i><sub>2</sub> (замість реохорда), відомий <i>R</i><sub>0</sub> і «невідомий» <i>R<sub>x</sub></i> (задайте його опір, не дивлячись, або попросіть сусіда).</li>
            <li>Між вузлами увімкніть амперметр замість гальванометра.</li>
            <li>Змінюйте <i>R</i><sub>1</sub>, поки струм через амперметр не стане нульовим. Запишіть <i>R</i><sub>1</sub> і <i>R</i><sub>2</sub> у стовпці <i>l</i><sub>1</sub>, <i>l</i><sub>2</sub>.</li>
          </ol>
        ) : (
          <ol className="list-decimal space-y-1 pl-5">
            <li>Складіть коло: джерело — ключ — реохорд; паралельно до реохорда — послідовно з’єднані <i>R</i><sub>0</sub> і <i>R<sub>x</sub></i>; гальванометр — між точкою їх з’єднання і повзунком.</li>
            <li>Замкніть ключ і пересувайте повзунок, доки стрілка гальванометра не стане на нуль.</li>
            <li>Виміряйте довжини частин реохорда <i>l</i><sub>1</sub> і <i>l</i><sub>2</sub>.</li>
            <li>Виміряйте так опір двох резисторів, а також їх послідовного й паралельного з’єднань.</li>
          </ol>
        )}
        <p>Відомий опір <i>R</i><sub>0</sub> = <Cell id="R0" type="number" /> Ом</p>
        <DataTable
          rows={4}
          rowHead="Резистор"
          rowLabels={["R₁", "R₂", "R₁ + R₂ (послідовно)", "R₁ ∥ R₂ (паралельно)"]}
          cols={[
            { id: "l1", text: "l₁, см", label: <><i>l</i><sub>1</sub>, см</> },
            { id: "l2", text: "l₂, см", label: <><i>l</i><sub>2</sub>, см</> },
            { id: "Rx", text: "Rx, Ом", label: <><i>R<sub>x</sub></i>, Ом</> },
            { id: "Rt", text: "Rт (за формулами з’єднань), Ом", label: <><i>R</i><sub>т</sub>, Ом</> },
          ]}
        />
      </Section>
      <Section title="Опрацювання результатів експерименту">
        <p>1. Обчисліть <i>R<sub>x</sub></i> для кожного досліду. Розрахунок для першого:</p>
        <Answer id="c1" rows={2} />
        <p>2. За виміряними <i>R</i><sub>1</sub> і <i>R</i><sub>2</sub> обчисліть теоретичні опори послідовного і паралельного з’єднань і порівняйте з виміряними:</p>
        <Answer id="c2" rows={4} />
        <Hint title="Перевірте себе">
          <p>Найточніше вимірювання — коли повзунок близько до середини реохорда, тобто <i>R</i><sub>0</sub> близький до <i>R<sub>x</sub></i>. Якщо рівновага поблизу краю, виберіть інший <i>R</i><sub>0</sub>.</p>
        </Hint>
      </Section>
      <PhotoSection variant={variant} />
      <Conclusion items={["у чому полягає метод містка Уітстона і чому він точний;", "чи підтвердилися закони послідовного і паралельного з’єднань;", "причини похибки (неоднорідність дроту, опір з’єднань, чутливість гальванометра)."]} />
    </LabForm>
  );
}

export function BlackBoxBlank({ variant, media, sheetName }: { variant: NVariant; media?: ReactNode; sheetName: string }) {
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />
      <Section title="Теоретичні відомості">
        <p>
          «Чорна скринька» — коробка з виводами, всередині якої невідомим чином з’єднано кілька елементів: резистори, діод,
          конденсатор, джерело. Ідентифікувати її вміст можна лише вимірюваннями на виводах:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li><b>резистор</b> — однаковий опір за будь-якої полярності;</li>
          <li><b>діод</b> — малий опір в одному напрямку і дуже великий в іншому;</li>
          <li><b>конденсатор</b> — омметр спочатку показує малий опір, який швидко зростає до «нескінченності» (конденсатор заряджається);</li>
          <li><b>джерело</b> — вольтметр показує напругу без зовнішнього живлення.</li>
        </ul>
      </Section>
      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          <li>Спочатку виміряйте вольтметром напругу між усіма парами виводів — чи немає всередині джерела.</li>
          <li>Омметром виміряйте опір між кожною парою виводів у прямій і зворотній полярності.</li>
          <li>Запишіть результати в таблицю, зверніть увагу на покази, що змінюються з часом.</li>
        </ol>
        <p>Номер скриньки: <Cell id="box" /></p>
        <DataTable
          rows={3}
          rowHead="Виводи"
          rowLabels={["1–2", "2–3", "1–3"]}
          cols={[
            { id: "U", text: "Напруга U, В", label: <>Напруга <i>U</i>, В</> },
            { id: "Rf", text: "Опір (пряма полярність), Ом", label: <>Опір («+» на першому виводі), Ом</> },
            { id: "Rb", text: "Опір (зворотна полярність), Ом", label: <>Опір («+» на другому виводі), Ом</> },
          ]}
        />
      </Section>
      <Section title="Опрацювання результатів експерименту">
        <p>1. Проаналізуйте покази для кожної пари виводів: який елемент (або яке з’єднання елементів) між ними?</p>
        <Answer id="c1" rows={5} />
        <p>2. Накресліть схему вмісту «чорної скриньки» (на аркуші, сфотографуйте) і вкажіть номінали резисторів:</p>
        <ImageCanvas label="Схема вмісту «чорної скриньки»" height={300} minHeight={200} />
        <Hint title="Підказка">
          <p>Якщо опір 1–3 дорівнює сумі опорів 1–2 і 2–3 — елементи з’єднано послідовно через вивід 2. Якщо в одному напрямку опір «∞», а в іншому — сотні ом, у цій гілці є діод.</p>
        </Hint>
      </Section>
      <PhotoSection variant={variant} />
      <Conclusion items={["які елементи містить «чорна скринька» і як їх з’єднано;", "за якими ознаками ви розпізнали кожен елемент;", "як можна перевірити ваш висновок іншими вимірюваннями."]} />
    </LabForm>
  );
}

export { CapacitorBench, WheatstoneBench, BlackBoxBench } from "./elec-benches";
