import { Eye, EyeOff } from "lucide-react";
import { useLowVision } from "@/lib/theme";

/** Кнопка «Версія для людей з вадами зору» (контрастна тема + великий шрифт) */
export function LowVisionButton() {
  const { active, toggle } = useLowVision();
  const label = active ? "Звичайна версія сторінки" : "Версія для людей з вадами зору";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={active}
      aria-label={label}
      title={label}
      data-html2canvas-ignore
      className={`inline-flex h-9 items-center gap-2 rounded-full border px-3 text-sm font-semibold backdrop-blur transition ${
        active
          ? "border-[#ffe600] bg-[#ffe600] text-black"
          : "border-current/25 bg-white/10 hover:bg-white/20"
      }`}
    >
      {active ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      <span className="hidden md:inline">{active ? "Звичайна версія" : "Для слабозорих"}</span>
    </button>
  );
}
