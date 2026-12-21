import type { ReactNode } from "react";
import { LabForm, Need, StudentBlock, Cell } from "./lab-form";
import { Section } from "./lab-shell";
import { Choice, WordBank } from "./oop";
import type { TestQuestion } from "./oop-test";
import type { GhostItem } from "./block-builder";
import {
  byVariant, OopExample, OopFree, OopIntro, OopMedia, OopScheme, OopSelf, OopTestSection,
  oopSheet, tq, useLv, type Lv, type OopVariant,
} from "./oop-kit";
import { makeOopGrading } from "@/labs/grading";

/* Лабораторна робота № 5 (7 клас) «Густина» — адаптований бланк для всіх варіантів. */

const GRADING = makeOopGrading(
  { data: "записано масу тіла та рівні води", calc: "об’єм тіла й густина" },
  {
    3: "Тіло й рідина: маса, об’єм, густина, тест із 5 питань, схема, висновок із пропусками.",
    4: "Тверде тіло: маса, об’єм за рівнями води, густина за прикладом, тест із 4 питань, схема за зразком, банк слів.",
    5: "Тверде тіло з дорослим: маса, рівні води, тест із 3 питань, схема за зразком, вибір відповіді.",
  },
);

function tests(v: OopVariant, lv: Lv): TestQuestion[] {
  if (lv === 5)
    return [
      tq("Тіло опустили у воду. Рівень води…", [{ text: "піднявся", emoji: "⬆️" }, { text: "опустився", emoji: "⬇️" }], 0, "Тіло займає місце у воді.", "Рівень води піднявся."),
      tq("Чим міряють масу?", [{ text: "терезами", emoji: "⚖️" }, { text: "мензуркою", emoji: "🧪" }], 0, "На них зважують.", "Масу міряють терезами."),
      tq("Чим міряють об’єм рідини?", [{ text: "мензуркою", emoji: "🧪" }, { text: "годинником", emoji: "⏰" }], 0, "На ній є мілілітри.", "Об’єм міряють мензуркою."),
    ];
  const n = lv === 3 ? 4 : 3;
  const cut = <T,>(a: T[]) => a.slice(0, n);
  const varQ = byVariant(v, {
    instruments: tq("Як дивитися на шкалу мензурки?", cut(["око на рівні води", "згори", "знизу", "збоку під кутом"]), 0, "Так не буде помилки.", "Око — на рівні поверхні води."),
    video: tq("Як точно прочитати рівень води у відео?", cut(["поставити відео на паузу", "дивитися швидко", "вимкнути звук", "вгадати"]), 0, "Пауза зупиняє кадр.", "На паузі рівень видно чітко."),
    other: tq("Як у симуляції покласти тіло в мензурку?", cut(["перетягнути його мишею", "написати число", "натиснути «Стоп»", "ніяк"]), 0, "Тіло можна тягнути.", "Тіло перетягують у мензурку."),
  });
  if (lv === 4)
    return [
      tq("Як знайти об’єм тіла?", ["V₂ − V₁", "V₂ + V₁", "V₁ · V₂"], 0, "Рівень з тілом мінус рівень без тіла.", "V = V₂ − V₁."),
      tq("Як знайти густину?", ["m : V", "m · V", "m + V"], 0, "Масу поділіть на об’єм.", "ρ = m : V."),
      tq("m = 40 г, V = 20 см³. ρ = ?", ["2 г/см³", "60 г/см³", "800 г/см³"], 0, "40 : 20.", "2 г/см³."),
      ...varQ,
    ];
  return [
    tq("Як знайти об’єм тіла мензуркою?", ["V₂ + V₁", "V₂ − V₁", "V₁ : V₂", "лише V₁"], 1, "Рівень з тілом мінус рівень без тіла.", "V = V₂ − V₁."),
    tq("Густина — це…", ["m : V", "m · V", "V : m", "m − V"], 0, "Масу ділять на об’єм.", "ρ = m : V."),
    tq("m = 54 г, V = 20 см³. ρ = ?", ["2,7 г/см³", "74 г/см³", "1080 г/см³", "0,37 г/см³"], 0, "54 : 20.", "2,7 г/см³ — як алюміній."),
    tq("1 мл — це…", ["1 см³", "1 м³", "1 г", "10 см³"], 0, "Мілілітр і кубічний сантиметр однакові.", "1 мл = 1 см³."),
    ...varQ,
  ];
}

const GHOST: GhostItem[] = [
  { t: "balance", x: 190, y: 228, r: 0, s: 0.8 },
  { t: "beaker", x: 440, y: 238, r: 0, s: 1 },
  { t: "body", x: 440, y: 210, r: 0, s: 0.8 },
];

export function OopDensity({ variant, media }: { variant: OopVariant; media?: ReactNode }) {
  const lv = useLv();
  return (
    <LabForm sheetName={oopSheet("Густина", variant)} oopGrading={GRADING}>
      <StudentBlock />

      <OopIntro
        steps={[
          "Зважте тіло. Запишіть масу m.",
          "Подивіться на рівень води в мензурці. Це V₁.",
          "Опустіть тіло у воду. Новий рівень — V₂.",
          "Знайдіть об’єм тіла й густину.",
        ]}
        steps5={["Зважити тіло", "Прочитати рівень води", "Опустити тіло у воду", "Прочитати новий рівень"]}
      >
        <p>
          Ми знаходимо масу й об’єм тіла. Потім ділимо масу на об’єм — це <strong>густина ρ</strong>.
        </p>
      </OopIntro>

      <Section title="Експеримент">
        <Need ids={["m", "V1", "V2", ...(lv === 3 ? ["ml1", "ml2", "Vl"] : [])]} text="Запишіть масу й рівні води." />
        <OopMedia variant={variant} media={media} />
        <p><strong>Тверде тіло</strong></p>
        <p>Маса тіла m = <Cell id="m" /> г</p>
        <p>Вода без тіла V₁ = <Cell id="V1" /> мл</p>
        <p>Вода з тілом V₂ = <Cell id="V2" /> мл</p>
        {lv === 3 && (
          <>
            <p><strong>Рідина</strong></p>
            <p>Склянка з рідиною m₁ = <Cell id="ml1" /> г</p>
            <p>Порожня склянка m₂ = <Cell id="ml2" /> г</p>
            <p>Об’єм рідини в мензурці V = <Cell id="Vl" /> мл</p>
          </>
        )}
      </Section>

      <Section title="Обчислення">
        <Need ids={lv === 5 ? ["V"] : lv === 4 ? ["V", "rho"] : ["V", "rho", "mlq", "rhol"]} text="Виконайте кроки обчислень." />
        {lv < 5 ? <OopExample>m = 40 г, V₁ = 50 мл, V₂ = 70 мл. V = 70 − 50 = 20 см³. ρ = 40 : 20 = 2 г/см³.</OopExample> : <p>Рахуйте разом із дорослим.</p>}
        <p>Крок 1. Об’єм тіла V = V₂ − V₁ = <Cell id="V" /> см³</p>
        {lv < 5 && <p>Крок 2. Густина ρ = m : V = <Cell id="rho" /> г/см³</p>}
        {lv === 3 && (
          <>
            <p>Крок 3. Маса рідини m = m₁ − m₂ = <Cell id="mlq" /> г</p>
            <p>Крок 4. Густина рідини ρ = m : V = <Cell id="rhol" /> г/см³</p>
          </>
        )}
      </Section>

      <OopScheme
        variant={variant}
        blocks={{ 3: ["table", "balance", "weight", "beaker", "body", "glass"], 4: ["balance", "beaker", "body", "glass"], 5: ["balance", "beaker", "body"] }}
        blockNames={{ beaker: "Мензурка з водою", body: "Тіло на нитці" }}
        labels={["терези", "мензурка", "тіло", "вода", "склянка", "гирі"]}
        ghost={GHOST}
      />

      <OopTestSection questions={tests(variant, lv)} />

      <Section title="Висновок">
        <Need ids={lv === 5 ? ["oop_c1", "oop_c2"] : ["oop_c1", "oop_c2", "oop_c_rho"]} text="Заповніть висновок." />
        {lv < 5 ? (
          <>
            <WordBank id="oop_c1" text="Об’єм тіла я знайшов(ла) за допомогою [___]." words={lv === 3 ? ["мензурки", "терезів", "секундоміра"] : ["мензурки", "терезів"]} />
            <WordBank id="oop_c2" text="Щоб знайти густину, масу [___] на об’єм." words={["ділять", "множать"]} />
            <p>Густина мого тіла ρ = <Cell id="oop_c_rho" /> г/см³.</p>
            <OopFree />
          </>
        ) : (
          <>
            <Choice id="oop_c1" question="Тіло у воді — рівень води…" options={["піднявся", "опустився"]} />
            <Choice id="oop_c2" question="Об’єм води міряють…" options={["мензуркою", "терезами"]} />
          </>
        )}
      </Section>

      <OopSelf />
    </LabForm>
  );
}
