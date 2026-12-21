import type { ReactNode } from "react";
import { Answer, Need } from "./lab-form";
import { Section } from "./lab-shell";
import { Choice, OrderSteps } from "./oop";
import { OopTest, type TestQuestion } from "./oop-test";
import { BlockBuilder, type GhostItem } from "./block-builder";
import { useOopLevel } from "./oop-context";

/*
 * Спільні частини ООП-бланків (робіти 7 класу № 2–10 та експериментальна № 1).
 * Кожна робота — окремий файл oop-<робота>.tsx з тестами, таблицею й висновком;
 * один бланк на всі варіанти роботи: variant + media (відео / симуляція / модель)
 * передає файл варіанта з src/labs.
 */

export type OopVariant = "instruments" | "video" | "simulation" | "model";
export type Lv = 3 | 4 | 5;

export function useLv(): Lv {
  const level = useOopLevel();
  return level === 5 ? 5 : level === 4 ? 4 : 3;
}

/**
 * Питання тесту. Варіанти відповіді переставляються за текстом питання
 * (завжди однаково), щоб правильна відповідь не стояла щоразу першою —
 * у файлах робіт її зручно писати першою або будь-де.
 */
export function tq(
  q: string,
  options: TestQuestion["options"],
  correct: number,
  hint: string,
  explain: string,
): TestQuestion {
  const n = options.length;
  let h = 0;
  for (const ch of q) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const shift = h % n;
  const rotated = options.map((_, i) => options[(i - shift + n) % n]);
  return { q, options: rotated, correct: (correct + shift) % n, hint, explain };
}

/** Питання тесту, яке залежить від варіанта (прилади / відео / симуляція) */
export function byVariant(v: OopVariant, map: Partial<Record<OopVariant | "other", TestQuestion>>): TestQuestion[] {
  const q = map[v] ?? map.other;
  return q ? [q] : [];
}

/** Розділ «Що ми робимо»: короткий опис + кроки (рівень 5 — розставити кроки по порядку) */
export function OopIntro({ children, steps, steps5 }: { children: ReactNode; steps: string[]; steps5?: string[] }) {
  const lv = useLv();
  return (
    <Section title="Що ми робимо">
      {children}
      {lv < 5 ? (
        <ol className="list-decimal space-y-1 pl-6">
          {steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
      ) : (
        <OrderSteps id="oop_steps" steps={steps5 ?? steps} />
      )}
    </Section>
  );
}

const MEDIA_TIP: Record<OopVariant, string> = {
  instruments: "Працюйте з приладами разом із дорослим. Числа записуйте одразу.",
  video: "Дивіться відео. Ставте його на паузу, щоб спокійно прочитати число. Можна переглядати ще раз.",
  simulation: "Працюйте в симуляції. Числа записуйте одразу.",
  model: "Працюйте в моделі. Числа записуйте одразу.",
};

/** Відео / симуляція / модель / рисунок установки в розділі «Експеримент» */
export function OopMedia({ variant, media }: { variant: OopVariant; media?: ReactNode }) {
  return (
    <>
      <p className="rounded-xl bg-muted/60 px-3 py-2 text-base">💡 {MEDIA_TIP[variant]}</p>
      {media}
    </>
  );
}

/** Приклад обчислення в рамці */
export function OopExample({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl bg-muted/60 px-3 py-2 text-base">
      <strong>Приклад.</strong> {children}
    </p>
  );
}

/** Розділ «Схема установки» з конструктором блоків */
export function OopScheme({
  variant,
  blocks,
  blockNames,
  labels,
  ghost,
}: {
  variant: OopVariant;
  blocks: Record<Lv, string[]>;
  blockNames?: Record<string, string>;
  labels: string[];
  ghost?: GhostItem[];
}) {
  const lv = useLv();
  const photo = variant === "instruments" ? "фото вашої установки" : "знімок екрана";
  const set = blocks[lv];
  return (
    <Section title="Схема установки">
      <p>
        Складіть схему з блоків.{lv >= 4 && ghost && " Світлі блоки — це зразок."} Можна додати {photo}.
      </p>
      <Need ids={["oop_scheme"]} or="figure img" text={`Складіть схему або додайте ${photo}.`} />
      <BlockBuilder
        id="oop_scheme"
        label="Схема установки з блоків"
        photoLabel={variant === "instruments" ? "Фото установки" : "Знімок екрана"}
        blocks={set}
        blockNames={blockNames}
        labels={lv === 3 ? labels : labels.slice(0, Math.max(2, labels.length - 2))}
        ghost={lv >= 4 && ghost ? ghost.filter((g) => set.includes(g.t)) : undefined}
        ghostDefault={lv >= 4 && !!ghost}
        pencil={lv === 3}
        customText={lv === 3}
      />
    </Section>
  );
}

export function OopTestSection({ questions }: { questions: TestQuestion[] }) {
  return (
    <Section title="Тест: перевір себе">
      <Need ids={["oop_test_result"]} text="Дайте відповіді й натисніть «Перевірити тест»." />
      <OopTest id="oop_test" questions={questions} />
    </Section>
  );
}

/** Необов'язкове речення своїми словами (рівень 3) */
export function OopFree() {
  const lv = useLv();
  if (lv !== 3) return null;
  return (
    <>
      <p>Своїми словами (за бажанням):</p>
      <Answer id="oop_c_free" rows={3} />
    </>
  );
}

export function OopSelf({ best = ["вимірювання", "схема", "тест"] }: { best?: string[] }) {
  return (
    <Section title="Моя самооцінка">
      <p className="text-sm text-muted-foreground">Ці відповіді не впливають на оцінку.</p>
      <Choice id="oop_self1" question="⭐ Що вийшло найкраще?" options={best} />
      <Choice id="oop_self2" question="☆ З чим потрібна допомога?" options={["рахувати", "писати", "нічого"]} />
    </Section>
  );
}

/** Підпис аркуша для звіту: «… (відео, ООП)» */
export function oopSheet(base: string, v: OopVariant) {
  const tag = { instruments: "прилади", video: "відео", simulation: "симуляція", model: "модель" }[v];
  return `${base} (${tag}, ООП)`;
}
