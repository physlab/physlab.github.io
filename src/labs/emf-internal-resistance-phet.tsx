import {
  LabForm,
  StudentBlock,
  Answer,
  Cell,
  HeaderCell,
  LabTable,
  Td,
  ImageCanvas,
} from "@/components/lab/lab-form";
import { Section, Simulation } from "@/components/lab/lab-shell";
import { Formula } from "@/components/formula";
import { EmfIVChart } from "@/components/lab/emf-iv-chart";
import { Hint } from "@/components/lab/hint";
import type { LabDefinition } from "./types";
import { GraphTask } from "@/components/lab/graph-task";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopGeneric } from "@/components/lab/oop-generic";
import { G11 } from "@/components/lab/oop-g11";

const TRIALS = [1, 2, 3, 4, 5];
const SIMULATION_URL =
  "https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_all.html";

function Content() {
  const oopLevel = useOopLevel();
  if (oopLevel) return <OopGeneric work={G11[2]} variant="simulation" media={<Simulation
          src={SIMULATION_URL}
          title="PhET: Circuit Construction Kit — DC"
        />} />;
  return (
    <LabForm sheetName="ЕРС і внутрішній опір (PhET)">
      <StudentBlock />

      <Section title="Підготовка до експерименту">
        <p>1. Перш ніж виконувати роботу, переконайтеся, що ви знаєте:</p>
        <p>1) як зображується на схемі електричне коло з джерелом струму, ключем, реостатом, амперметром і вольтметром;</p>
        <Answer id="v_scheme" rows={3} />
        <p>
          2) закон Ома для повного кола та формулу для визначення внутрішнього
          опору джерела струму (візьміть до уваги, що{" "}
          IR = U).
        </p>
        <Answer id="v_ohm" rows={4} />

        <p>
          2. Накресліть у зошиті схему кола, яке ви збиратимете в симуляторі, і
          додайте її фото в блок «Фото» нижче.
        </p>

        <p>3. Визначте ціну поділки (крок показів) приладів у симуляторі.</p>
        <p>
          Ціна поділки амперметра = <Cell id="ammeter_division" /> А
        </p>
        <p>
          Ціна поділки вольтметра = <Cell id="voltmeter_division" /> В
        </p>
      </Section>

      <Section title="Експеримент">
        <p>
          <em>Результати вимірювань і обчислень відразу заносьте до таблиць.</em>
        </p>

        <p>
          1. Складіть електричне коло в симуляторі за накресленою вами схемою:
          джерело струму (Battery), ключ (Switch), реостат (за потреби —
          резистор зі змінним опором), амперметр (Ammeter) — послідовно, а
          вольтметр (Voltmeter) — до зовнішньої ділянки кола. Увімкніть
          відображення числових значень (<strong>Values</strong>). Задайте
          батареї ненульовий внутрішній опір (у параметрах батареї) і запишіть
          його для подальшого порівняння: r<sub>задане</sub> ={" "}
          <Cell id="r_set" /> Ом.
        </p>
        <p>
          2. Установіть опір реостата максимальним. Виміряйте напругу на клемах
          джерела струму у випадку, коли ключ розімкнено (отримане значення
          відповідатиме ЕРС джерела струму — ε<sub>вим</sub>).
        </p>
        <p>
          3. Замкніть ключ і виміряйте силу струму I в колі та напругу U на
          зовнішній ділянці кола.
        </p>
        <p>
          4. Змініть опір реостата й знову виміряйте силу струму I та напругу
          U.
        </p>
        <p>5. Повторіть дії, описані в п. 4, ще тричі.</p>

        <Simulation
          src={SIMULATION_URL}
          title="PhET: Circuit Construction Kit — DC"
        />


        <LabTable>
          <thead>
            <tr>
              <HeaderCell id="h1" text="Номер досліду">
                Номер досліду
              </HeaderCell>
              <HeaderCell id="h2" text="ЕРС εвим, В">
                ЕРС ε<sub>вим</sub>, В
              </HeaderCell>
              <HeaderCell id="h3" text="Сила струму I, А">
                Сила струму I, А
              </HeaderCell>
              <HeaderCell id="h4" text="Напруга U, В">
                Напруга U, В
              </HeaderCell>
              <HeaderCell id="h5" text="Внутрішній опір r, Ом">
                Внутрішній опір r, Ом
              </HeaderCell>
              <HeaderCell id="h6" text="Середнє значення внутрішнього опору rсер, Ом">
                Середнє значення внутрішнього опору r<sub>сер</sub>, Ом
              </HeaderCell>
              <HeaderCell id="h7" text="Результати вимірювань">
                Результати вимірювань:
                <br />r = r<sub>сер</sub> ± Δr, Ом
                <br />ε = ε<sub>вим</sub> ± Δε, В
              </HeaderCell>
            </tr>
          </thead>
          <tbody>
            {TRIALS.map((n) => (
              <tr key={n}>
                <Td>{n}</Td>
                {n === 1 && (
                  <Td rowSpan={TRIALS.length}>
                    <Cell id="eps" />
                  </Td>
                )}
                <Td>
                  <Cell id={`I${n}`} />
                </Td>
                <Td>
                  <Cell id={`U${n}`} />
                </Td>
                <Td>
                  <Cell id={`r${n}`} />
                </Td>
                {n === 1 && (
                  <>
                    <Td rowSpan={TRIALS.length}>
                      <Cell id="r_mean" />
                    </Td>
                    <Td rowSpan={TRIALS.length}>
                      <p>
                        r = <Cell id="r_result" />
                      </p>
                      <p>
                        ε = <Cell id="eps_result" />
                      </p>
                    </Td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </LabTable>
        <Hint title="Як виміряти ЕРС">
          <p>ЕРС вимірюють вольтметром, приєднаним безпосередньо до полюсів джерела при розімкненому колі, коли струм майже не тече.</p>
        </Hint>
      </Section>

      <Section title="Фото">
        <ImageCanvas
          label="Прикріпіть фото (скріншоти)"
          height={400}
          minHeight={250}
          maxHeight={700}
          maxImages={6}
        />
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>
          1. Скориставшись формулою, визначте внутрішній опір r джерела струму
          за результатом кожного досліду та середнє значення внутрішнього опору
          (r<sub>сер</sub>):
        </p>
        <Formula math="r = \dfrac{\varepsilon_{\text{вим}} - U}{I}" />
        <Formula math="r_{\text{сер}} = \dfrac{r_1 + r_2 + r_3 + r_4 + r_5}{5}" />
        <Answer id="calc_1" rows={2} />

        <p>2. Оцініть абсолютну похибку вимірювання ЕРС джерела струму:</p>
        <Formula math="\Delta\varepsilon = \Delta\varepsilon_{\text{прил}} + \Delta\varepsilon_{\text{вип}}" />
        <p>
          де Δε<sub>прил</sub> — похибка вольтметра (див. Додаток 2);
          Δε<sub>вип</sub> — випадкова похибка (похибка відліку), яка в даному
          випадку дорівнює половині ціни поділки шкали вольтметра.
        </p>
        <p>
          Δε<sub>прил</sub> = <Cell id="d_eps_device" /> В&nbsp;&nbsp;&nbsp;
          Δε<sub>вип</sub> = <Cell id="d_eps_random" /> В&nbsp;&nbsp;&nbsp;
          Δε = <Cell id="d_eps" /> В
        </p>

        <p>
          3. Оцініть абсолютну (Δr) та відносну (ε<sub>r</sub>) похибки
          вимірювання внутрішнього опору джерела струму:
        </p>
        <Formula math="\Delta r = \dfrac{|r_{\text{сер}} - r_1| + |r_{\text{сер}} - r_2| + |r_{\text{сер}} - r_3| + |r_{\text{сер}} - r_4| + |r_{\text{сер}} - r_5|}{5}" />
        <Formula math="\varepsilon_r = \dfrac{\Delta r}{r_{\text{сер}}}" />
        <p>
          Δr = <Cell id="d_r" /> Ом&nbsp;&nbsp;&nbsp; ε<sub>r</sub> ={" "}
          <Cell id="eps_r" />
        </p>

        <p>
          4. Округліть результати, скориставшись правилами округлення
          (абсолютну похибку завжди округлюють до однієї значущої цифри із
          завищенням, а результат вимірювання — до величини розряду, що
          залишився в абсолютній похибці після округлення), і подайте
          результати вимірювання ЕРС і внутрішнього опору у вигляді:
        </p>
        <Formula math="r = r_{\text{сер}} \pm \Delta r; \qquad \varepsilon = \varepsilon_{\text{вим}} \pm \Delta\varepsilon" />
        <p>
          r = <Cell id="r_final" /> Ом&nbsp;&nbsp;&nbsp; ε ={" "}
          <Cell id="eps_final" /> В
        </p>
        <Hint title="Внутрішній опір">
          <p>r = (ε − U)/I: напруга під навантаженням менша за ЕРС саме через спад напруги на внутрішньому опорі.</p>
          <p>Сила струму короткого замикання I = ε/r — дуже велика, тому джерело ніколи не замикають без навантаження.</p>
        </Hint>
      </Section>

      <Section title="Аналіз експерименту та його результатів">
        <p>
          За результатами експерименту сформулюйте і запишіть висновок, у якому
          зазначте:
        </p>
        <p>
          1) які фізичні величини ви вимірювали; значення якої величини було
          встановлено шляхом прямих вимірювань, а якої — непрямих;
        </p>
        <Answer id="v1" rows={4} />
        <p>2) якими є результати вимірювань;</p>
        <Answer id="v2" rows={4} />
        <p>
          3) у чому причина похибок вимірювань; вимірювання якої величини дає
          найбільшу похибку.
        </p>
        <Answer id="v3" rows={4} />
        <Hint title="Про що написати у висновку">
          <p>Висновок відповідає на мету роботи. Назвіть, які характеристики джерела ви визначили, і запишіть ε і r з похибками з одиницями вимірювання.</p>
          <p>Причини похибки шукайте в самому експерименті: клас точності приладів, зміна ЕРС під час досліду, опір проводів. Загальні слова на кшталт «прилади неточні» без пояснення — слабкий висновок.</p>
        </Hint>
      </Section>

      <Section title="Творче завдання">
        <p>
          1. Доведіть, що графік залежності напруги U на зовнішній ділянці кола
          від сили струму I в колі — відрізок прямої, який починається в точці{" "}
          (I = 0; U = ε) і закінчується в
          точці (I = ε/r; U = 0).
        </p>
        <Answer id="c1" rows={5} />

        <p>
          2. За отриманими в ході експерименту даними побудуйте графік
          залежності I(U). (Про правила побудови графіка за експериментальними
          точками див. у Додатку 2.)
        </p>
        <GraphTask id="graph_I_U" x={{ label: "Напруга U, В", min: 0, max: 5 }} y={{ label: "Сила струму I, А", min: 0, max: 2 }}>
          <EmfIVChart />
        </GraphTask>

        <p>
          3. Продовживши графік до перетину з осями напруги і сили струму,
          визначте ЕРС джерела струму і силу струму короткого замикання.
        </p>
        <p>
          ε = <Cell id="eps_graph" /> В&nbsp;&nbsp;&nbsp; I<sub>к.з</sub> ={" "}
          <Cell id="I_short" /> А
        </p>

        <p>
          4. Скориставшись формулою, визначте внутрішній опір джерела струму:
        </p>
        <Formula math="I_{\text{к.з}} = \dfrac{\varepsilon}{r}" />
        <p>
          r = <Cell id="r_graph" /> Ом
        </p>

        <p>
          5. Яке із значень ЕРС джерела струму і значень внутрішнього опору,
          виміряних різними методами, є найбільш точними? Поясніть чому.
        </p>
        <Answer id="c5" rows={4} />
      </Section>
    </LabForm>
  );
}

const lab: LabDefinition = {
  slug: "exp2-emf-internal-resistance-phet",
  grade: 11,
  graph: true,
  badge: "2.2",
  number: "№ 2",
  title: "Вимірювання ЕРС і внутрішнього опору джерела струму",
  variant: "Симуляція PhET",
  goal: "визначити ЕРС і внутрішній опір батареї на основі результатів вимірювань сили струму в колі та напруги на зовнішній ділянці кола в симуляції.",
  equipment: "комп'ютер або смартфон з доступом до інтернету, браузер.",
  sheetName: "ЕРС і внутрішній опір (PhET)",
  meta: {
    title:
      "Вимірювання ЕРС і внутрішнього опору джерела струму (симуляція PhET) — експериментальна робота №2, варіант 2",
    description:
      "Визначте ЕРС і внутрішній опір батареї в симуляції PhET Circuit Construction Kit: DC.",
  },
  Content,
};

export default lab;
