"use client";

import { useEffect, useRef } from "react";
import { Chart, registerables } from "chart.js";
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
import { Figure, Section, Simulation } from "@/components/lab/lab-shell";
import { Formula } from "@/components/formula";
import graphExample from "@/assets/resistor-av-method-graph-example.png";
import { Hint } from "@/components/lab/hint";
import type { LabDefinition } from "./types";
import { useOopLevel } from "@/components/lab/oop-context";
import { OopResistance } from "@/components/lab/oop-circuits";
import { GraphTask } from "@/components/lab/graph-task";

const SIMULATION_URL =
  "https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_all.html";

Chart.register(...registerables);

const TRIALS = [1, 2, 3];
const U_CELL_IDS = TRIALS.map((n) => `U${n}`);
const I_CELL_IDS = TRIALS.map((n) => `I${n}`);

function getPoints(): Array<{ x: number; y: number }> {
  const points: Array<{ x: number; y: number }> = [];
  // Змінюємо 'i' на 'index' у параметрах arrow-функції
  TRIALS.forEach((_, index) => {
    const uInput = document.getElementById(
      U_CELL_IDS[index],
    ) as HTMLInputElement | null;
    const iInput = document.getElementById(
      I_CELL_IDS[index],
    ) as HTMLInputElement | null;
    const u = parseFloat(uInput?.value ?? "");
    const i = parseFloat(iInput?.value ?? ""); // Тепер тут немає конфлікту імен
    if (!Number.isNaN(u) && !Number.isNaN(i)) points.push({ x: u, y: i });
  });
  points.sort((a, b) => a.x - b.x);
  return points;
}

/**
 * Least-squares line through the origin (I = k·U), since the task
 * explicitly requires the fit line to pass through (0, 0) — an ordinary
 * regression wouldn't guarantee that.
 */
function fitThroughOrigin(points: Array<{ x: number; y: number }>) {
  const sumXY = points.reduce((acc, p) => acc + p.x * p.y, 0);
  const sumX2 = points.reduce((acc, p) => acc + p.x * p.x, 0);
  if (sumX2 === 0) return null;
  return sumXY / sumX2; // slope k = 1/R
}

/**
 * Live I(U) chart: scatter of measured points plus a best-fit line
 * forced through the origin, redrawn as the U/I Cells change.
 */
function ResistorIVChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const chart = new Chart<"line", Array<{ x: number; y: number }>, number>(
      canvas,
      {
        type: "line",
        data: {
          datasets: [
            {
              label: "I(U)",
              data: [],
              borderColor: "transparent",
              backgroundColor: "#667eea",
              pointRadius: 6,
              showLine: false,
            },
            {
              label: "Лінія через (0;0)",
              data: [],
              borderColor: "red",
              backgroundColor: "transparent",
              borderWidth: 2,
              pointRadius: 0,
              showLine: true,
              tension: 0,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: {
              type: "linear",
              min: 0,
              title: { display: true, text: "Напруга U, В" },
            },
            y: {
              min: 0,
              title: { display: true, text: "Сила струму I, А" },
            },
          },
          plugins: { legend: { display: false } },
        },
      },
    );

    const redraw = () => {
      const points = getPoints();
      const slope = fitThroughOrigin(points);
      const maxU = points.length ? Math.max(...points.map((p) => p.x)) : 1;
      const line =
        slope !== null
          ? [
              { x: 0, y: 0 },
              { x: maxU, y: slope * maxU },
            ]
          : [];

      chart.data.datasets[0].data = points;
      chart.data.datasets[1].data = line;
      chart.update();
    };

    const inputs = [...U_CELL_IDS, ...I_CELL_IDS]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLInputElement => el !== null);

    inputs.forEach((input) => input.addEventListener("input", redraw));
    redraw();

    return () => {
      inputs.forEach((input) => input.removeEventListener("input", redraw));
      chart.destroy();
    };
  }, []);

  return (
    <div className="chart-container">
      <canvas ref={canvasRef} id="resistorIVChart" width={600} height={400} />
    </div>
  );
}

function Content() {
  const oop = useOopLevel();
  if (oop) return <OopResistance variant="simulation" media={<Simulation
          src={SIMULATION_URL}
          title="PhET: Circuit Construction Kit — DC"
        />} />;
  return (
    <LabForm sheetName="Опір провідника (А та V, PhET)">
      <StudentBlock />

      <Section title="Підготовка до експерименту">
        <p>1. Перш ніж виконувати роботу, переконайтеся, що ви знаєте:</p>
        <p>1) вимоги безпеки під час роботи з електричними колами;</p>
        <Answer id="v_safety" rows={3} />

        <p>
          2) правила, яких необхідно дотримуватися, здійснюючи вимірювання за
          допомогою амперметра та вольтметра.
        </p>
        <Answer id="v_meter_rules" rows={3} />

        <p>2. Визначте ціну поділки шкал амперметра та вольтметра.</p>
        <p>
          Ціна поділки амперметра = <Cell id="ammeter_division" /> А
        </p>
        <p>
          Ціна поділки вольтметра = <Cell id="voltmeter_division" /> В
        </p>
      </Section>

      <Section title="Експеримент">
        <p>
          <em>Результати вимірювань відразу заносьте до таблиці.</em>
        </p>

        <p>
          1. Складіть електричне коло в симуляторі: джерело живлення (Battery),
          резистор (Resistor), амперметр (Ammeter) послідовно з резистором,
          вольтметр (Voltmeter) — паралельно до резистора, і регульований
          резистор (Resistor, з увімкненою позначкою &quot;Resistance&quot; для
          його ролі реостата) для зміни струму в колі. Увімкніть позначку{" "}
          <strong>Values</strong>, щоб бачити числові покази приладів.
        </p>

        <p>
          2. Встановіть реостат у середнє положення (середнє значення опору).
        </p>
        <p>
          3. Замкніть коло (ключ у положенні &quot;увімкнено&quot;) і виміряйте
          напругу на резисторі та силу струму в ньому.
        </p>
        <p>
          4. Плавно змінюючи опір реостата, збільште силу струму в резисторі.
          Запишіть покази вольтметра та амперметра.
        </p>
        <p>
          5. Змінюючи опір реостата у протилежний бік, ще двічі виміряйте
          напругу на резисторі та силу струму в ньому.
        </p>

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
              <HeaderCell id="h2" text="Напруга U, В">
                Напруга U, В
              </HeaderCell>
              <HeaderCell id="h3" text="Сила струму I, А">
                Сила струму I, А
              </HeaderCell>
              <HeaderCell id="h4" text="Опір R, Ом">
                Опір R, Ом
              </HeaderCell>
            </tr>
          </thead>
          <tbody>
            {TRIALS.map((n) => (
              <tr key={n}>
                <Td>{n}</Td>
                <Td>
                  <Cell id={`U${n}`} />
                </Td>
                <Td>
                  <Cell id={`I${n}`} />
                </Td>
                <Td>
                  <Cell id={`R${n}`} />
                </Td>
              </tr>
            ))}
          </tbody>
        </LabTable>
        <Hint title="Як увімкнути прилади">
          <p>Амперметр вмикають послідовно з тим елементом, струм у якому вимірюють, вольтметр — паралельно до нього (до його виводів).</p>
          <p>Затискач «+» приладу з'єднуйте з тим проводом, що йде від «+» джерела. Якщо стрілка відхиляється в інший бік — поміняйте підключення проводів до приладу.</p>
        </Hint>
      </Section>

      <Section title="Опрацювання результатів експерименту">
        <p>1. Обчисліть опір резистора для кожного випадку:</p>
        <Formula math="R = \dfrac{U}{I}" />
        <Answer id="calc_1" rows={2} />
        <p>2. Результати обчислень занесіть до таблиці.</p>
        <Hint title="Обчислення опору">
          <p>R = U/I. Якщо струм виміряно в міліамперах, переведіть в ампери: поділіть на 1000.</p>
          <p>Для того самого резистора опір у різних дослідах має вийти майже однаковим — опір не залежить від напруги.</p>
        </Hint>
      </Section>

      <Section title="Знімок симуляції">
        <ImageCanvas
          label="Прикріпіть знімок екрана симуляції"
          height={400}
          minHeight={250}
          maxHeight={700}
          maxImages={6}
        />
      </Section>

      <Section title="Аналіз експерименту та його результатів">
        <p>
          Проаналізувавши експеримент і його результати, зробіть висновок, у
          якому зазначте:
        </p>

        <p>
          1) яку фізичну величину й за допомогою яких приладів ви навчилися
          вимірювати;
        </p>
        <Answer id="v1" rows={4} />

        <p>
          2) чи залежить вимірювана величина від сили струму в резисторі та
          напруги на ньому;
        </p>
        <Answer id="v2" rows={4} />

        <p>3) які чинники вплинули на точність вимірювання.</p>
        <Answer id="v3" rows={4} />
        <Hint title="Про що написати у висновку">
          <p>Висновок відповідає на мету роботи. Назвіть, яку величину ви визначали, і запишіть отримане значення опору з одиницями вимірювання.</p>
          <p>Причини похибки шукайте в самому експерименті: ціна поділки приладів, опір з'єднувальних проводів, нагрівання резистора. Загальні слова на кшталт «прилади неточні» без пояснення — слабкий висновок.</p>
        </Hint>
      </Section>

      <Section title="Творче завдання">
        <p>
          За отриманими під час експерименту даними побудуйте графік залежності
          сили струму в резисторі від напруги на його кінцях (вольт-амперну
          характеристику резистора). За графіком визначте значення опору
          резистора.
        </p>
        <p>
          <strong>Зверніть увагу:</strong> через похибку вимірювання точки
          можуть не належати одній прямій, що проходить через початок координат
          (U = 0, I = 0). У цьому випадку будуйте графік так, щоб він проходив
          через точку (0; 0) і щоб з обох боків від графіка була приблизно
          однакова кількість експериментальних точок. Для визначення опору
          резистора використайте будь-яку точку отриманого графіка (див. приклад
          на рисунку):
        </p>

        <Figure
          src={graphExample}
          alt="Приклад графіка I(U): пряма, проведена через початок координат і по можливості рівномірно між точками, з позначеною точкою для визначення опору"
          className="w-full max-w-xs mx-auto"
        />

        <GraphTask id="graph_I_U" x={{ label: "Напруга U, В", min: 0, max: 5 }} y={{ label: "Сила струму I, А", min: 0, max: 1 }}>

          <ResistorIVChart />

        </GraphTask>

        <p>
          Опір резистора, визначений за графіком: R = <Cell id="R_graph" /> Ом
        </p>
      </Section>
    </LabForm>
  );
}

const lab: LabDefinition = {
  slug: "resistor-av-method-phet",
  grade: 8,
  graph: true,
  badge: "6.3",
  number: "№ 6",
  title: "Вимірювання опору провідника за допомогою амперметра та вольтметра",
  variant: "Симуляція PhET",
  goal: "навчитися визначати опір провідника за допомогою амперметра та вольтметра; переконатися на досліді в тому, що опір провідника не залежить від сили струму в ньому та напруги на його кінцях.",
  equipment: "комп'ютер або смартфон з доступом до інтернету, браузер.",
  sheetName: "Опір провідника (А та V, PhET)",
  meta: {
    title:
      "Вимірювання опору провідника (симуляція PhET) — лабораторна робота №6 (8 клас), варіант 3",
    description:
      "Визначте опір провідника за допомогою амперметра та вольтметра в симуляції PhET Circuit Construction Kit: DC.",
  },
  Content,
};

export default lab;
