import type { ReactNode } from "react";
import { LabForm, StudentBlock, Answer, Cell, HeaderCell, LabTable, Td } from "../lab-form";
import { Section, Figure } from "../lab-shell";
import { Formula } from "@/components/formula";
import { Hint } from "../hint";
import { ExpIntro, PhotoSection, type G10Variant } from "./kit";
import drop from "@/assets/g10/l8-drop.webp";

/* 10 клас, № 8 «Вимірювання поверхневого натягу рідини» — бланк для всіх варіантів. */

export function SurfaceTensionBlank({ variant, media, sheetName }: { variant: G10Variant; media?: ReactNode; sheetName: string }) {
  const video = variant === "video", model = variant === "model";
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />

      <Section title="Теоретичні відомості">
        <div className="flex flex-wrap items-start gap-4">
          <div className="min-w-0 flex-1 space-y-2">
            <p>
              У ході повільного витікання рідини з тонкої вертикальної трубки на кінці трубки утворюється крапля. Відрив краплі
              відбувається в той момент, коли сила тяжіння зрівнюється із силою поверхневого натягу, що діє на краплю вздовж кола
              шийки краплі:
            </p>
            <Formula math="F_{пов}=F_{тяж},\quad m_0 g=\sigma l" />
            <p>де <i>m</i>₀ — маса краплі; σ — поверхневий натяг рідини; <i>l</i> = π<i>d</i> — довжина кола (<i>d</i> — внутрішній діаметр трубки).</p>
            <p>Масу краплі можна знайти за формулою</p>
            <Formula math="m_0=\rho V_0=\dfrac{\rho V}{N}" />
            <p>де ρ — густина рідини; <i>V</i> — об’єм рідини, що витекла; <i>N</i> — кількість крапель. Отже,</p>
            <Formula math="\sigma=\dfrac{\rho V g}{N\pi d}" />
          </div>
          <Figure src={drop} alt="Крапля на кінці трубки: сила поверхневого натягу й сила тяжіння" className="w-28" />
        </div>
      </Section>

      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          <li>{video ? "Визначте за відео" : model ? "Натисніть «Штангенциркуль» і запишіть" : "Виміряйте"} діаметр вихідного отвору шприца.</li>
          <li>
            {video
              ? "Порахуйте краплі, що утворюються, поки зі шприца витікає 2 мл води (за потреби сповільніть відео)."
              : model
                ? "Наберіть у шприц 2 мл води. Натискайте «Натиснути на поршень» і рахуйте краплі, доки шприц не спорожніє."
                : "Наберіть у шприц 2 мл води. Повільно натискаючи на поршень і рахуючи краплі, викапайте воду у склянку."}
          </li>
          <li>Повторіть дослід ще 3–4 рази.</li>
        </ol>
        <LabTable>
          <thead>
            <tr>
              {["Номер досліду", "Діаметр отвору d, × 10⁻³ м", "Об’єм води V, × 10⁻⁶ м³"].map((h, i) => (
                <HeaderCell key={h} id={`h${i + 1}`} text={h} rowSpan={2}>{h}</HeaderCell>
              ))}
              <HeaderCell id="h4" text="Кількість крапель" colSpan={2}>Кількість крапель</HeaderCell>
              <HeaderCell id="h5" text="Поверхневий натяг σ сер, × 10⁻³ Н/м" rowSpan={2}>Поверхневий натяг σ<sub>сер</sub>, × 10⁻³ Н/м</HeaderCell>
            </tr>
            <tr>
              <HeaderCell id="h6" text="N"><i>N</i></HeaderCell>
              <HeaderCell id="h7" text="N сер"><i>N</i><sub>сер</sub></HeaderCell>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4].map((n) => (
              <tr key={n}>
                <Td>{n}</Td>
                {n === 1 && (
                  <>
                    <Td rowSpan={4}><Cell id="d" type="number" /></Td>
                    <Td rowSpan={4}><Cell id="V" type="number" /></Td>
                  </>
                )}
                <Td><Cell id={`N${n}`} type="number" /></Td>
                {n === 1 && (
                  <>
                    <Td rowSpan={4}><Cell id="Nsr" type="number" /></Td>
                    <Td rowSpan={4}><Cell id="sigma" type="number" /></Td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </LabTable>
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>1. За результатами дослідів знайдіть середню кількість крапель <i>N</i><sub>сер</sub>.</p>
        <Answer id="c1" rows={2} />
        <p>2. Обчисліть середнє значення поверхневого натягу води:</p>
        <Formula math="\sigma_{сер}=\dfrac{\rho V g}{N_{сер}\pi d}" />
        <Answer id="c2" rows={3} />
        <p>3. Оцініть відносну похибку експерименту, порівнявши отримане значення σ<sub>сер</sub> із табличним σ<sub>табл</sub>:</p>
        <Formula math="\varepsilon=\left|1-\dfrac{\sigma_{сер}}{\sigma_{табл}}\right|\cdot 100\,\%" />
        <Answer id="c3" rows={2} />
        <Hint title="Перевірте себе">
          <p>Табличне значення поверхневого натягу води за 20 °C — близько 73 · 10⁻³ Н/м. Не забудьте перевести мілілітри в кубічні метри (2 мл = 2 · 10⁻⁶ м³), а міліметри — в метри.</p>
        </Hint>
      </Section>

      <PhotoSection variant={variant} />

      <Section title="Аналіз експерименту та його результатів">
        <p>Проаналізуйте експеримент і його результати. Сформулюйте висновок, у якому зазначте:</p>
        <p>1) величину, яку ви вимірювали;</p>
        <Answer id="v1" rows={2} />
        <p>2) отриманий результат;</p>
        <Answer id="v2" rows={2} />
        <p>3) причини похибки;</p>
        <Answer id="v3" rows={4} />
        <p>4) чи здається вам запропонований спосіб зручним.</p>
        <Answer id="v4" rows={3} />
      </Section>

      <Section title="Творче завдання">
        <p>
          Запропонуйте експеримент щодо виявлення залежності поверхневого натягу рідини від температури рідини та від наявності в
          рідині домішок. {model ? "Перевірте припущення на моделі (температура води, мило)." : "Проведіть експерименти,"} зробіть висновок.
        </p>
        <Answer id="creative" rows={8} />
      </Section>
    </LabForm>
  );
}
