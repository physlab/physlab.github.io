import type { ReactNode } from "react";
import { LabForm, StudentBlock, Answer, Cell, HeaderCell, LabTable, Td } from "../lab-form";
import { Section, Figure } from "../lab-shell";
import { Formula } from "@/components/formula";
import { Hint } from "../hint";
import { ExpIntro, PhotoSection, type G10Variant } from "./kit";
import setup from "@/assets/g10/l2-setup.webp";

/* 10 клас, № 2 «Вивчення руху тіла по колу» — бланк для варіантів «За відео» і «Модель». */

const HEAD: [string, string][] = [
  ["Маса кульки m, кг", "m"],
  ["Радіус кола r, м", "r"],
  ["Час руху t, с", "t"],
  ["Кількість обертів N", "N"],
  ["Рівнодійна F вимір, Н", "Fv"],
  ["Період обертання T, с", "T"],
  ["Обертова частота n, с⁻¹", "n"],
  ["Лінійна швидкість v, м/с", "v"],
  ["Доцентрове прискорення a дц, м/с²", "a"],
  ["Рівнодійна F обч, Н", "Fo"],
];

export function CircularMotionBlank({ variant, media, sheetName }: { variant: G10Variant; media?: ReactNode; sheetName: string }) {
  const video = variant === "video";
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />

      <Section title="Підготовка до експерименту">
        <p>
          {video
            ? "На аркуші нарисовано концентричні кола радіусами 8, 10, 11 см. Кулька на нитці підвішена до лапки штатива над центром кіл."
            : "У моделі кулька на нитці (довжина 55 см) підвішена над аркушем із концентричними колами радіусами 8, 10, 11 см."}
        </p>
        <Figure src={setup} alt="Конічний маятник над аркушем із колами; вимірювання рівнодійної динамометром" className="mx-auto w-full max-w-md" />
      </Section>

      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          <li>{video ? "Визначте за відео масу кульки." : "Натисніть «Зважити кульку» й запишіть її масу."}</li>
          <li>
            {video
              ? "Визначте інтервал часу t, за який кулька здійснює 10 повних обертів по колу."
              : "Оберіть коло й розкрутіть маятник. Виміряйте секундоміром інтервал часу t, за який кулька здійснить 10 повних обертів."}
          </li>
          <li>
            {video ? "Визначте" : "Натисніть «Виміряти динамометром» і запишіть"} модуль рівнодійної <i>F</i><sub>вимір</sub>, зрівноваживши її силою
            пружності пружини динамометра.
          </li>
          <li>Проведіть аналогічний дослід для решти кіл.</li>
        </ol>
        <LabTable>
          <thead>
            <tr>
              {HEAD.map(([h], i) => (
                <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>
              ))}
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3].map((k) => (
              <tr key={k}>
                {HEAD.map(([, id]) => (
                  <Td key={id}><Cell id={`${id}${k}`} type={id === "N" ? undefined : "number"} /></Td>
                ))}
              </tr>
            ))}
          </tbody>
        </LabTable>
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>1. Визначте період обертання <i>T</i>, обертову частоту <i>n</i>, лінійну швидкість <i>v</i> руху кульки:</p>
        <Formula math="T=\dfrac{t}{N}\qquad n=\dfrac{N}{t}\qquad v=\dfrac{2\pi r}{T}" />
        <Answer id="c1" rows={4} />
        <p>2. Визначте модуль доцентрового прискорення кульки:</p>
        <Formula math="a_{дц}=\dfrac{4\pi^2 r}{T^2}" />
        <Answer id="c2" rows={3} />
        <p>3. Визначте модуль рівнодійної сил, які надають кульці доцентрового прискорення:</p>
        <Formula math="F_{обч}=m\,a_{дц}" />
        <Answer id="c3" rows={3} />
        <p>
          4. Порівняйте виміряне й обчислене значення рівнодійної сил, визначте відносну похибку експериментальної
          перевірки рівності <i>F</i><sub>обч</sub> = <i>F</i><sub>вимір</sub>:
        </p>
        <Formula math="\dfrac{F_{вимір}}{F_{обч}}\qquad \varepsilon=\left|\dfrac{F_{обч}}{F_{вимір}}-1\right|\cdot 100\,\%" />
        <Answer id="c4" rows={3} />
        <Hint title="Перевірте одиниці">
          <p>Радіус кола підставляйте в метрах (10 см = 0,1 м), масу — в кілограмах. Обертова частота вимірюється в с⁻¹ (обертів за секунду).</p>
        </Hint>
      </Section>

      <PhotoSection variant={variant} />

      <Section title="Аналіз експерименту та його результатів">
        <p>Проаналізуйте експеримент і його результати. Сформулюйте висновок, у якому зазначте:</p>
        <p>1) фізичні величини, які ви визначали;</p>
        <Answer id="v1" rows={4} />
        <p>2) точність проведеного експерименту та причини похибки.</p>
        <Answer id="v2" rows={5} />
      </Section>

      <Section title="Творче завдання">
        <p>
          Використовуючи результати експерименту й виконавши додаткові вимірювання, визначте силу натягу нитки, що діє
          на кульку під час експерименту. Опишіть свої дії, наведіть математичні розрахунки.
        </p>
        <Answer id="creative" rows={8} />
      </Section>
    </LabForm>
  );
}
