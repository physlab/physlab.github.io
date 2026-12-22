import { createContext, useContext, useEffect, type ReactNode } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { setVoiceEnabled } from "./oop-tools";
import { useOopLevel } from "./oop-context";

/*
 * Налаштування роботи, які вчитель задає в списку робіт і які приходять в адресі:
 *   ?track=0 — не фіксувати виходи зі сторінки (за замовчуванням фіксуються);
 *   ?voice=0 — вимкнути озвучення в ООП-варіанті (за замовчуванням увімкнено).
 * Озвучення учень може вимкнути/увімкнути й кнопкою на сторінці роботи — тоді
 * змінюється адреса (setVoice), тож налаштування зберігається при оновленні сторінки.
 */

export interface LabOptions {
  track: boolean;
  voice: boolean;
  setVoice?: (on: boolean) => void;
}

const Ctx = createContext<LabOptions>({ track: true, voice: true });

export const parseOff = (v: unknown) => v === 0 || v === "0" || v === false || v === "false";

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
