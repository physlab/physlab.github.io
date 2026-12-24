import { createContext, useContext, useEffect, type ReactNode } from "react";
import { LineChart, Volume2, VolumeX } from "lucide-react";
import { GRAPH_MODES, useGraphMode, type GraphMode } from "./graph-task";
import { setVoiceEnabled } from "./oop-tools";
import { useOopLevel } from "./oop-context";

/*
 * Налаштування роботи, які вчитель задає в списку робіт і які приходять в адресі:
 *   ?track=1 — фіксувати виходи зі сторінки (без параметра виходи не фіксуються);
 *   ?voice=0 — вимкнути озвучення в ООП-варіанті (за замовчуванням увімкнено).
 * Озвучення учень може вимкнути/увімкнути й кнопкою на сторінці роботи — тоді
 * змінюється адреса (setVoice), тож налаштування зберігається при оновленні сторінки.
 */

export interface LabOptions {
  track: boolean;
  voice: boolean;
  setVoice?: (on: boolean) => void;
  /** Змінити режим графіка (?graph=…) — лише для робіт із графіком */
  setGraph?: (m: GraphMode) => void;
  /** ?nush=12.3 — робота відкрита зі списку НУШ */
  nush?: string;
}

const Ctx = createContext<LabOptions>({ track: false, voice: true });

export const parseOff = (v: unknown) => v === 0 || v === "0" || v === false || v === "false";
export const parseOn = (v: unknown) => v === 1 || v === "1" || v === true || v === "true";

export function LabOptionsProvider({ value, children }: { value: LabOptions; children: ReactNode }) {
  // глобальний прапорець озвучення — до першого рендеру дочірніх компонентів
  setVoiceEnabled(value.voice, false);
  useEffect(() => setVoiceEnabled(value.voice), [value.voice]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLabOptions = () => useContext(Ctx);

/** Кнопка «Озвучення: увімк./вимк.» у шапці роботи (лише в ООП-варіанті) */
export function VoiceToggle() {
  const oop = useOopLevel();
  const { voice, setVoice } = useLabOptions();
  if (!oop || !setVoice) return null;
  const label = voice ? "Вимкнути озвучення" : "Увімкнути озвучення";
  return (
    <button
      type="button"
      onClick={() => setVoice(!voice)}
      aria-pressed={voice}
      aria-label={label}
      title={label}
      className="inline-flex h-9 items-center gap-2 rounded-full border border-current/25 bg-white/10 px-3 text-sm font-medium backdrop-blur transition hover:bg-white/20"
    >
      {voice ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
      <span className="hidden sm:inline">{voice ? "Озвучення увімк." : "Озвучення вимк."}</span>
    </button>
  );
}

/** Перемикач режиму графіка в шапці роботи (лише для робіт із графіком; в ООП 4–5 — завжди авто) */
export function GraphModeToggle({ enabled }: { enabled: boolean }) {
  const oop = useOopLevel();
  const mode = useGraphMode();
  const { setGraph } = useLabOptions();
  if (!enabled || !setGraph || oop > 0) return null; // в ООП-бланках графік не будують вручну
  return (
    <label
      title="Режим побудови графіка"
      className="relative inline-flex h-9 items-center gap-2 rounded-full border border-current/25 bg-white/10 gap-1.5 pl-2.5 pr-1.5 text-sm font-medium backdrop-blur transition hover:bg-white/20"
    >
      <LineChart className="size-4 shrink-0" />
      <span className="sr-only">Режим побудови графіка</span>
      <span aria-hidden className="hidden sm:inline">Графік:</span>
      <select
        value={mode}
        onChange={(e) => setGraph(e.target.value as GraphMode)}
        className="cursor-pointer appearance-none bg-transparent pr-1 text-sm font-medium text-current outline-none [&>option]:text-black"
      >
        {GRAPH_MODES.map((m) => (
          <option key={m.id} value={m.id}>
            {m.short}
          </option>
        ))}
      </select>
    </label>
  );
}
