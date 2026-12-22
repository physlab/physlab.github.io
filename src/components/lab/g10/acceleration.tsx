import type { ReactNode } from "react";
import { LabForm, StudentBlock, Answer, Cell, HeaderCell, LabTable, Td } from "../lab-form";
import { Section, Figure } from "../lab-shell";
import { Formula } from "@/components/formula";
import { Hint } from "../hint";
import { ExpIntro, PhotoSection, type G10Variant } from "./kit";
import setup from "@/assets/g10/l1-setup.webp";

/* 10 клас, № 1 «Визначення прискорення тіла…» — бланк для варіантів «За відео» і «Модель». */

export function AccelerationBlank({ variant, media, sheetName }: { variant: G10Variant; media?: ReactNode; sheetName: string }) {
  const video = variant === "video";
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />

      <Section title="Підготовка до експерименту">
        {video ? (
          <p>Розгляньте установку: жолоб закріплено в лапці штатива під невеликим кутом до горизонту, у нижній частині жолоба — металевий циліндр, у верхній — позначка, від якої пускають кульку.</p>
        ) : (
          <p>Модель: жолоб під невеликим кутом до горизонту, у нижній частині — металевий циліндр, у верхній — позначка. Кут нахилу та положення позначки змінюються повзунками.</p>
        )}
        <Figure src={setup} alt="Жолоб на штативі, кулька й циліндр" className="mx-auto w-full max-w-md" />
      </Section>

      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          <li>{video ? "Визначте за відео" : "Виміряйте за шкалою моделі"} відстань <i>s</i> від позначки до циліндра (ця відстань дорівнює модулю переміщення кульки вздовж жолоба).</li>
          <li>
            {video
              ? "Визначте за відео час t₁, за який скочується кулька (до моменту її удару об металевий циліндр)."
              : "Натисніть «Відпустити кульку» — секундомір запуститься разом із кулькою. Коли кулька вдариться об циліндр, натисніть «Стоп». Запишіть час t₁."}
          </li>
          <li>Повторіть дослід ще тричі.</li>
        </ol>
        <LabTable>
          <thead>
            <tr>
              <HeaderCell id="h1" text="№" rowSpan={2}>№</HeaderCell>
              <HeaderCell id="h2" text="Переміщення кульки s, м" rowSpan={2}>Переміщення кульки <i>s</i>, м</HeaderCell>
              <HeaderCell id="h3" text="Час руху кульки" colSpan={2}>Час руху кульки</HeaderCell>
              <HeaderCell id="h4" text="Прискорення кульки a сер, м/с²" rowSpan={2}>Прискорення <i>a</i><sub>сер</sub>, м/с²</HeaderCell>
              <HeaderCell id="h5" text="Похибка вимірювання прискорення" colSpan={2}>Похибка вимірювання прискорення</HeaderCell>
              <HeaderCell id="h6" text="Результат a = a сер ± Δa, м/с²" rowSpan={2}>Результат <i>a</i> = <i>a</i><sub>сер</sub> ± Δ<i>a</i>, м/с²</HeaderCell>
            </tr>
            <tr>
              <HeaderCell id="h7" text="t i, с"><i>t<sub>i</sub></i>, с</HeaderCell>
              <HeaderCell id="h8" text="t сер, с"><i>t</i><sub>сер</sub>, с</HeaderCell>
              <HeaderCell id="h9" text="відносна ε a, %">відносна ε<sub>a</sub>, %</HeaderCell>
              <HeaderCell id="h10" text="абсолютна Δa, м/с²">абсолютна Δ<i>a</i>, м/с²</HeaderCell>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4].map((n) => (
              <tr key={n}>
                <Td>{n}</Td>
                {n === 1 && <Td rowSpan={4}><Cell id="s" type="number" /></Td>}
                <Td><Cell id={`t${n}`} type="number" /></Td>
                {n === 1 && (
                  <>
                    <Td rowSpan={4}><Cell id="tsr" type="number" /></Td>
                    <Td rowSpan={4}><Cell id="asr" type="number" /></Td>
                    <Td rowSpan={4}><Cell id="eps_a" type="number" /></Td>
                    <Td rowSpan={4}><Cell id="da" type="number" /></Td>
                    <Td rowSpan={4}><Cell id="result" /></Td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </LabTable>
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>1. Обчисліть середній час руху кульки:</p>
        <Formula math="t_{сер}=\dfrac{t_1+t_2+t_3+t_4}{4}" />
        <Answer id="c1" rows={2} />
        <p>2. Обчисліть середнє значення прискорення кульки:</p>
        <Formula math="a_{сер}=\dfrac{2s}{t_{сер}^2}" />
        <Answer id="c2" rows={2} />
        <p>3. Обчисліть абсолютну та відносну похибки вимірювання:</p>
        <p>1) часу:</p>
        <Formula math="\Delta t_{сер}=\dfrac{|t_1-t_{сер}|+|t_2-t_{сер}|+|t_3-t_{сер}|+|t_4-t_{сер}|}{4};\quad \varepsilon_t=\dfrac{\Delta t_{сер}}{t_{сер}}" />
        <Answer id="c3" rows={3} />
        <p>2) модуля переміщення:</p>
        <Formula math="\Delta s=\Delta s_{прил}+\Delta s_{вип};\quad \varepsilon_s=\dfrac{\Delta s}{s}" />
        <p className="text-sm text-muted-foreground">
          Похибка приладу дорівнює половині ціни поділки шкали. Якщо вимірювання проводилися один раз, випадкова
          похибка теж дорівнює половині ціни поділки шкали приладу.{" "}
          {video ? "Ціну поділки стрічки оцініть за відео." : "Ціна поділки шкали моделі — 1 см."}
        </p>
        <Answer id="c4" rows={3} />
        <p>3) модуля прискорення:</p>
        <Formula math="\varepsilon_a=\varepsilon_s+2\varepsilon_t;\quad \Delta a=\varepsilon_a\cdot a_{сер}" />
        <Answer id="c5" rows={2} />
        <p>4. Округліть результати та запишіть результат вимірювання прискорення.</p>
        <p className="text-sm text-muted-foreground">
          Абсолютну похибку Δa округлюють до однієї значущої цифри із завищенням, а результат вимірювання a<sub>сер</sub> —
          до розряду, який залишився в абсолютній похибці після округлення.
        </p>
        <Answer id="c6" rows={2} />
        <Hint title="Перевірте себе">
          <p>Для кульки на похилому жолобі прискорення зазвичай становить кілька десятих м/с². Відносна похибка часу множиться на 2, тому саме вимірювання часу дає найбільший внесок у похибку.</p>
        </Hint>
      </Section>

      <PhotoSection variant={variant} />

      <Section title="Аналіз експерименту та його результатів">
        <p>Проаналізуйте експеримент та його результати. Зробіть висновок, у якому зазначте:</p>
        <p>1) величину, яку ви вимірювали;</p>
        <Answer id="v1" rows={3} />
        <p>2) результат вимірювання;</p>
        <Answer id="v2" rows={3} />
        <p>3) причини похибки;</p>
        <Answer id="v3" rows={4} />
        <p>4) вимірювання якої величини дає найбільшу похибку.</p>
        <Answer id="v4" rows={4} />
      </Section>

      <Section title="Творче завдання">
        <p>
          Подумайте, від яких чинників залежить прискорення, з яким тіло скочується похилою площиною. Запишіть план
          проведення відповідного експерименту, {variant === "model" ? "проведіть його на моделі (змінюючи кут нахилу)" : "проведіть його"} та зробіть висновок щодо правильності вашого припущення.
        </p>
        <Answer id="creative" rows={8} />
      </Section>
    </LabForm>
  );
}
