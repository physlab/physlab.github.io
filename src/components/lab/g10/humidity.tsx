import type { ReactNode } from "react";
import { LabForm, StudentBlock, Answer, Cell, HeaderCell, LabTable, Td } from "../lab-form";
import { Section, Figure } from "../lab-shell";
import { Formula } from "@/components/formula";
import { Hint } from "../hint";
import { ExpIntro, PhotoSection, type G10Variant } from "./kit";
import setup from "@/assets/g10/l7-setup.webp";

/* 10 клас, № 7 «Вимірювання відносної вологості повітря» — бланк для всіх варіантів. */

/** Психрометрична таблиця: рядок — показ сухого термометра (13…25 °C), стовпці — Δt = 0…10 °C */
export const PSYCHRO: Record<number, number[]> = {
  13: [100, 89, 79, 69, 59, 49, 40, 31, 23, 14, 6],
  14: [100, 89, 79, 70, 60, 51, 42, 34, 25, 17, 9],
  15: [100, 90, 80, 71, 61, 52, 44, 36, 27, 20, 12],
  16: [100, 90, 81, 71, 62, 54, 46, 37, 30, 22, 15],
  17: [100, 90, 81, 72, 64, 55, 47, 39, 32, 24, 17],
  18: [100, 91, 82, 73, 65, 56, 49, 41, 34, 27, 20],
  19: [100, 91, 82, 74, 65, 58, 50, 43, 35, 29, 22],
  20: [100, 91, 83, 74, 66, 59, 51, 44, 37, 30, 24],
  21: [100, 91, 83, 75, 67, 60, 52, 46, 39, 32, 26],
  22: [100, 92, 83, 76, 68, 61, 54, 47, 40, 34, 28],
  23: [100, 92, 84, 76, 69, 61, 55, 48, 42, 36, 30],
  24: [100, 92, 84, 77, 69, 62, 56, 49, 43, 37, 31],
  25: [100, 92, 84, 77, 70, 63, 57, 50, 44, 38, 33],
};
const RHO_N: [number, number][] = [
  [2, 5.6], [4, 6.4], [6, 7.3], [8, 8.3], [10, 9.4], [12, 10.7], [14, 12.1], [16, 13.6],
  [18, 15.4], [20, 17.3], [22, 19.4], [24, 21.8], [26, 24.4], [28, 27.2], [30, 30.3],
];

export function HumidityBlank({ variant, media, sheetName }: { variant: G10Variant; media?: ReactNode; sheetName: string }) {
  const video = variant === "video";
  return (
    <LabForm sheetName={sheetName}>
      <StudentBlock />

      <Section title="Психрометрична таблиця (таблиця 1)">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center text-xs sm:text-sm">
            <thead>
              <tr>
                <th rowSpan={2} className="border border-border p-1">Показ сухого термометра, °C</th>
                <th colSpan={11} className="border border-border p-1">Різниця показів сухого і вологого термометрів, °C</th>
              </tr>
              <tr>
                {Array.from({ length: 11 }, (_, i) => <th key={i} className="border border-border p-1">{i}</th>)}
              </tr>
              <tr>
                <th className="border border-border p-1" />
                <th colSpan={11} className="border border-border p-1 font-normal">Відносна вологість, %</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(PSYCHRO).map(([t, row]) => (
                <tr key={t}>
                  <td className="border border-border p-1 font-semibold">{t}</td>
                  {row.map((v, i) => <td key={i} className="border border-border p-1">{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Підготовка до експерименту">
        <p>
          {variant === "instruments"
            ? "Зберіть установку для визначення вологості повітря. Для цього закріпіть термометри в лапках штатива так, як показано на рисунку."
            : video
              ? "Розгляньте установку: два однакові термометри закріплено в лапках штатива; під одним із них — склянка з водою."
              : "Модель: два однакові термометри на штативі; під одним із них — склянка з водою кімнатної температури."}
        </p>
        <Figure src={setup} alt="Два термометри на штативі, склянка з водою під вологим термометром" className="mx-auto w-56" />
      </Section>

      <Section title="Експеримент">
        <ExpIntro variant={variant} media={media} />
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            {video ? "Під одним із термометрів ставлять склянку з водою, резервуар обертають вологою марлею, вільний кінець марлі опускають у воду." : variant === "model" ? "Натисніть «Обгорнути вологою марлею» — резервуар одного термометра обгорнуто марлею, кінець якої в склянці з водою." : "Поставте склянку з водою під одним із термометрів. Зволоживши марлю, оберніть нею резервуар термометра. Вільний кінець марлі опустіть у склянку з водою."}
          </li>
          <li>
            {video ? "Визначте за відео покази" : "Через 5–7 хв після того, як стовпчик вологого термометра припинить опускатися, зніміть покази"} сухого <i>t</i><sub>сух</sub> і вологого <i>t</i><sub>вол</sub> термометрів.
            {variant === "model" && " (У моделі час пришвидшено.)"}
          </li>
        </ol>
        <p className="font-semibold">Таблиця 2</p>
        <LabTable>
          <thead>
            <tr>
              {["Показ сухого термометра t сух, °C", "Показ вологого термометра t вол, °C", "Різниця показів Δt, °C", "Відносна вологість φ, %", "Густина насиченої пари ρ н (при t сух), г/м³", "Абсолютна вологість ρ а, г/м³"].map((h, i) => (
                <HeaderCell key={h} id={`h${i + 1}`} text={h}>{h}</HeaderCell>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {["tdry", "twet", "dt", "phi", "rhon", "rhoa"].map((id) => <Td key={id}><Cell id={id} type="number" /></Td>)}
            </tr>
          </tbody>
        </LabTable>
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>1. Визначте відносну вологість φ повітря {variant === "instruments" ? "в класі" : ""} за допомогою психрометричної таблиці. Отриманий результат занесіть до таблиці 2.</p>
        <p>2. За таблицею 3 визначте густину насиченої пари ρ<sub>н</sub> (за температури <i>t</i><sub>сух</sub>).</p>
        <p className="font-semibold">Таблиця 3. Залежність густини насиченої водяної пари від температури</p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center text-xs sm:text-sm">
            <tbody>
              <tr>
                <th className="border border-border p-1">t, °C</th>
                {RHO_N.map(([t]) => <td key={t} className="border border-border p-1">{t}</td>)}
              </tr>
              <tr>
                <th className="border border-border p-1">ρ<sub>н</sub>, г/м³</th>
                {RHO_N.map(([t, r]) => <td key={t} className="border border-border p-1">{String(r).replace(".", ",")}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
        <p>3. Знаючи відносну вологість φ повітря та густину насиченої пари ρ<sub>н</sub>, розрахуйте абсолютну вологість ρ<sub>а</sub>:</p>
        <Formula math="\varphi=\dfrac{\rho_а}{\rho_н}\cdot 100\,\%\quad\Rightarrow\quad \rho_а=\dfrac{\varphi\,\rho_н}{100\,\%}" />
        <Answer id="c1" rows={2} />
        <Hint title="Як користуватися психрометричною таблицею">
          <p>Знайдіть рядок із показом сухого термометра, а стовпець — із різницею показів Δt. На їх перетині — відносна вологість у відсотках. Якщо температура між рядками таблиці 3 (наприклад, 21 °C), візьміть середнє сусідніх значень.</p>
        </Hint>
      </Section>

      <PhotoSection variant={variant} />

      <Section title="Аналіз експерименту та його результатів">
        <p>Проаналізуйте експеримент і його результати. Сформулюйте висновок, у якому зазначте:</p>
        <p>1) модель якого фізичного приладу ви {variant === "instruments" ? "виготовили" : "використали"};</p>
        <Answer id="v1" rows={2} />
        <p>2) які фізичні величини виміряли за допомогою цього приладу та які результати отримали;</p>
        <Answer id="v2" rows={3} />
        <p>3) які чинники впливали на точність результатів проведеного експерименту.</p>
        <Answer id="v3" rows={4} />
      </Section>

      <Section title="Контрольні запитання">
        <p>1. Чи зміниться показ вологого термометра, якщо марлю змочити не водою, а спиртом? Якщо зміниться, то як? Відповідь обґрунтуйте.</p>
        <Answer id="q1" rows={4} />
        <p>2. Чому вологий термометр не слід розташовувати на сонці? На протязі?</p>
        <Answer id="q2" rows={4} />
      </Section>

      <Section title="Творче завдання">
        <p>
          Той факт, що повітря має масу, відомо навіть п’ятикласнику. А чи зможете ви оцінити, масі скількох п’ятикласників
          дорівнюватиме маса повітря в кабінеті фізики? Підтвердьте вашу оцінку відповідними розрахунками та поясненнями.
        </p>
        <Answer id="creative" rows={8} />
      </Section>
    </LabForm>
  );
}
