import type { ReactNode } from "react";
import { LabForm, StudentBlock, Answer, Cell, HeaderCell, LabTable, Td } from "../lab-form";
import { Section, Figure } from "../lab-shell";
import { Formula } from "@/components/formula";
import { Hint } from "../hint";
import { ExpIntro, PhotoSection, type G10Variant } from "./kit";
import scheme from "@/assets/g10/l3-scheme.webp";
import fig2 from "@/assets/g10/l3-fig2.webp";

/* 10 клас, № 3 «Дослідження руху зв’язаних тіл» — бланк для варіантів «За відео» і «Модель». */

export function ConnectedBodiesBlank({ variant, media, sheetName }: { variant: G10Variant; media?: ReactNode; sheetName: string }) {
  const video = variant === "video";
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />

      <Section title="Підготовка до експерименту">
        <p>1. {video ? "Розгляньте" : "Розгляньте модель"} експериментальн{video ? "у" : "ої"} установк{video ? "у" : "и"} (див. рис. 1).</p>
        <Figure src={scheme} alt="Рис. 1. Брусок на столі, з’єднаний ниткою через блок з тягарцем" className="mx-auto w-full max-w-md" />
        <p>
          2. Скориставшись формулою переміщення, доведіть: коли брусок 1 починає рух під дією тягарця 2, їх прискорення
          можна визначити за формулою
        </p>
        <Formula math="a=\dfrac{2H}{t^2}\qquad(1)" />
        <Answer id="p1" rows={3} />
        <p>
          3. Для кожного тіла запишіть рівняння другого закону Ньютона і, врахувавши, що <i>T</i>₁ = <i>T</i>₂, а
          <i> F</i><sub>тертя ковз</sub> = μ<i>N</i>, доведіть, що
        </p>
        <Formula math="\mu=\dfrac{m_2 g-(m_1+m_2)a}{m_1 g}\qquad(2)" />
        <Answer id="p2" rows={5} />
        <Hint title="Як вивести формулу (2)">
          <p>Брусок: m₁a = T − μm₁g. Тягарець: m₂a = m₂g − T. Додайте рівняння — сила натягу T скоротиться: (m₁ + m₂)a = m₂g − μm₁g. Звідси виразіть μ.</p>
        </Hint>
      </Section>

      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          <li>{video ? "Визначте за відео" : "Натисніть «Зважити» й запишіть"} масу <i>m</i>₁ бруска 1 та масу <i>m</i>₂ тягарця 2.</li>
          <li>{video ? "Визначте" : "Виміряйте за лінійкою моделі"} відстань <i>H</i> від тягарця до підлоги, коли брусок розташовано біля лівого краю.</li>
          <li>
            {video
              ? "Визначте час t, через який тягарець торкнеться підлоги. Запишіть результати всіх дослідів, показаних у відео."
              : "Натисніть «Відпустити брусок» — секундомір запуститься разом із рухом. Коли тягарець торкнеться підлоги, натисніть «Стоп». Не змінюючи початкового розташування тіл, повторіть дослід ще тричі."}
          </li>
        </ol>
        <LabTable>
          <thead>
            <tr>
              {["№", "Маса бруска m₁, кг", "Маса тягарця m₂, кг", "Висота падіння тягарця H, м"].map((h, i) => (
                <HeaderCell key={h} id={`h${i + 1}`} text={h} rowSpan={2}>{h}</HeaderCell>
              ))}
              <HeaderCell id="h5" text="Час падіння" colSpan={2}>Час падіння</HeaderCell>
              {["Прискорення тягарця a сер, м/с²", "Коефіцієнт тертя ковзання μ сер", "Відносна похибка ε, %"].map((h, i) => (
                <HeaderCell key={h} id={`h${i + 6}`} text={h} rowSpan={2}>{h}</HeaderCell>
              ))}
            </tr>
            <tr>
              <HeaderCell id="h9" text="t, с"><i>t</i>, с</HeaderCell>
              <HeaderCell id="h10" text="t сер, с"><i>t</i><sub>сер</sub>, с</HeaderCell>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4].map((n) => (
              <tr key={n}>
                <Td>{n}</Td>
                {n === 1 && (
                  <>
                    <Td rowSpan={4}><Cell id="m1" type="number" /></Td>
                    <Td rowSpan={4}><Cell id="m2" type="number" /></Td>
                    <Td rowSpan={4}><Cell id="H" type="number" /></Td>
                  </>
                )}
                <Td><Cell id={`t${n}`} type="number" /></Td>
                {n === 1 && (
                  <>
                    <Td rowSpan={4}><Cell id="tsr" type="number" /></Td>
                    <Td rowSpan={4}><Cell id="asr" type="number" /></Td>
                    <Td rowSpan={4}><Cell id="mu" type="number" /></Td>
                    <Td rowSpan={4}><Cell id="eps" type="number" /></Td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </LabTable>
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>1. Обчисліть середній час руху тягарця <i>t</i><sub>сер</sub>.</p>
        <Answer id="c1" rows={2} />
        <p>2. За формулою (1) визначте середнє прискорення руху тягарця <i>a</i><sub>сер</sub>.</p>
        <Answer id="c2" rows={2} />
        <p>3. За формулою (2) визначте середнє значення коефіцієнта тертя ковзання.</p>
        <Answer id="c3" rows={3} />
        <p>
          4. Оцініть відносну похибку експерименту, порівнявши значення коефіцієнта тертя ковзання дерева по дереву,
          отриманого в ході експерименту, з табличним значенням μ<sub>табл</sub>:
        </p>
        <Formula math="\varepsilon_\mu=\left|1-\dfrac{\mu_{сер}}{\mu_{табл}}\right|\cdot 100\,\%" />
        <Answer id="c4" rows={2} />
        <Hint title="Табличне значення">
          <p>Для дерева по дереву в довідниках наводять μ ≈ 0,25–0,5 (залежно від породи й обробки поверхні). Візьміть значення з таблиці вашого підручника.</p>
        </Hint>
      </Section>

      <PhotoSection variant={variant} />

      <Section title="Аналіз експерименту та його результатів">
        <p>Проаналізуйте експеримент і його результати. У висновку зазначте:</p>
        <p>1) величину, яку ви вимірювали;</p>
        <Answer id="v1" rows={3} />
        <p>2) результат вимірювання;</p>
        <Answer id="v2" rows={3} />
        <p>3) причини похибки.</p>
        <Answer id="v3" rows={4} />
      </Section>

      <Section title="Творче завдання">
        <p>
          Запишіть план проведення експерименту щодо визначення прискорення вільного падіння з використанням установки,
          зображеної на рис. 2. За можливості проведіть експеримент.
        </p>
        <Figure src={fig2} alt="Рис. 2. Два тягарці на нитці, перекинутій через блок" className="mx-auto w-32" />
        <Answer id="creative" rows={8} />
      </Section>
    </LabForm>
  );
}
