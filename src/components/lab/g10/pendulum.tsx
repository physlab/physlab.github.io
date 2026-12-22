import type { ReactNode } from "react";
import { LabForm, StudentBlock, Answer, Cell, HeaderCell, LabTable, Td } from "../lab-form";
import { Section, Figure } from "../lab-shell";
import { Formula } from "@/components/formula";
import { Hint } from "../hint";
import { ExpIntro, PhotoSection, type G10Variant } from "./kit";
import setup from "@/assets/g10/l5-setup.webp";

/* 10 клас, № 5 «Дослідження коливань нитяного маятника…» — бланк для варіантів «За відео», PhET і «Модель». */

export function PendulumBlank({ variant, media, sheetName }: { variant: G10Variant; media?: ReactNode; sheetName: string }) {
  const video = variant === "video", phet = variant === "phet";
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />

      <Section title="Підготовка до експерименту">
        {video && <p>Розгляньте маятник у відео: кулька на довгій нитці, підвішеній до лапки штатива; кулька майже торкається підлоги.</p>}
        {phet && (
          <p>
            Відкрийте режим «Lab» (Лабораторія). Залиште один маятник, увімкніть лінійку («Ruler») і секундомір
            («Stopwatch»). Тертя («Friction») встановіть на нуль, планету — Земля.
          </p>
        )}
        {variant === "model" && <p>У моделі маятник із металевою кулькою; довжину нитки змінюють повзунком, вимірюють за шкалою.</p>}
        <Figure src={setup} alt="Нитяний маятник на штативі" className="mx-auto w-32" />
      </Section>

      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          <li>{video ? "Визначте за відео" : "Виміряйте"} довжину маятника (відстань від точки підвісу до центра кульки).</li>
          <li>{video ? "Маятник відхиляють" : "Відхиліть маятник"} від положення рівноваги на 5–8 см {video ? "і відпускають" : "і відпустіть"}{phet ? " (кут близько 5°)" : ""}.</li>
          <li>{video ? "Визначте" : "Виміряйте"} інтервал часу, за який маятник здійснює 20 коливань.</li>
          <li>Повторіть дослід ще тричі, останнього разу (дослід 4) зменшивши довжину маятника вдвічі.</li>
        </ol>
        <LabTable>
          <thead>
            <tr>
              <HeaderCell id="h1" text="№" rowSpan={2}>№</HeaderCell>
              <HeaderCell id="h2" text="Довжина нитки l, м" rowSpan={2}>Довжина нитки <i>l</i>, м</HeaderCell>
              <HeaderCell id="h3" text="Кількість коливань N" rowSpan={2}>Кількість коливань <i>N</i></HeaderCell>
              <HeaderCell id="h4" text="Час коливань" colSpan={2}>Час коливань</HeaderCell>
              <HeaderCell id="h5" text="Період коливань T, с" rowSpan={2}>Період коливань <i>T</i>, с</HeaderCell>
            </tr>
            <tr>
              <HeaderCell id="h6" text="t, с"><i>t</i>, с</HeaderCell>
              <HeaderCell id="h7" text="t сер, с"><i>t</i><sub>сер</sub>, с</HeaderCell>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3].map((n) => (
              <tr key={n}>
                <Td>{n}</Td>
                {n === 1 && (
                  <>
                    <Td rowSpan={3}><Cell id="l1" type="number" /></Td>
                    <Td rowSpan={3}><Cell id="N1" type="number" /></Td>
                  </>
                )}
                <Td><Cell id={`t${n}`} type="number" /></Td>
                {n === 1 && (
                  <>
                    <Td rowSpan={3}><Cell id="tsr" type="number" /></Td>
                    <Td rowSpan={3}><Cell id="T1" type="number" /></Td>
                  </>
                )}
              </tr>
            ))}
            <tr>
              <Td>4</Td>
              <Td><Cell id="l4" type="number" /></Td>
              <Td><Cell id="N4" type="number" /></Td>
              <Td><Cell id="t4" type="number" /></Td>
              <Td>—</Td>
              <Td><Cell id="T4" type="number" /></Td>
            </tr>
          </tbody>
        </LabTable>
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p><strong>Частина 1. Вимірювання прискорення вільного падіння</strong></p>
        <p>1. За даними дослідів 1–3 визначте:</p>
        <p>1) середній час 20 коливань:</p>
        <Formula math="t_{сер}=\dfrac{t_1+t_2+t_3}{3}" />
        <Answer id="c1" rows={2} />
        <p>2) період коливань маятника:</p>
        <Formula math="T=\dfrac{t_{сер}}{N}" />
        <Answer id="c2" rows={2} />
        <p>3) прискорення вільного падіння:</p>
        <Formula math="g_{вим}=\dfrac{4\pi^2 l}{T^2}" />
        <Answer id="c3" rows={2} />
        <p>2. Оцініть відносну похибку експерименту, порівнявши значення прискорення вільного падіння з табличним (<i>g</i><sub>таб</sub> = 9,8 м/с²):</p>
        <Formula math="\varepsilon_g=\left|1-\dfrac{g_{вим}}{g_{таб}}\right|\cdot 100\,\%" />
        <Answer id="c4" rows={2} />
        <p><strong>Частина 2. Перевірка формули Гюйґенса</strong></p>
        <p>1. Для досліду 4 обчисліть період коливань маятника у два способи:</p>
        <p>1) скориставшись означенням періоду: <i>T</i> = <i>t</i>/<i>N</i></p>
        <Answer id="c5" rows={2} />
        <p>2) скориставшись формулою Гюйґенса (вважайте, що <i>g</i> = 9,8 м/с²):</p>
        <Formula math="T'=2\pi\sqrt{\dfrac{l}{g}}" />
        <Answer id="c6" rows={2} />
        <p>2. Оцініть відносну похибку експерименту:</p>
        <Formula math="\varepsilon_T=\left|1-\dfrac{T}{T'}\right|\cdot 100\,\%" />
        <Answer id="c7" rows={2} />
        <Hint title="Перевірте себе">
          <p>Для маятника завдовжки 1 м період близько 2 с, тож 20 коливань тривають близько 40 с. Якщо g вийшло, наприклад, 2,45 м/с² — найімовірніше, ви полічили півколивання як ціле (тоді період удвічі менший).</p>
        </Hint>
      </Section>

      <PhotoSection variant={variant} />

      <Section title="Аналіз експерименту та його результатів">
        <p>Проаналізуйте експеримент і його результати. У висновку зазначте:</p>
        <p>1) величини, які ви вимірювали;</p>
        <Answer id="v1" rows={3} />
        <p>2) чи залежать значення цих величин від довжини нитки (якщо залежать, то як);</p>
        <Answer id="v2" rows={4} />
        <p>3) причини похибки.</p>
        <Answer id="v3" rows={4} />
      </Section>
    </LabForm>
  );
}
