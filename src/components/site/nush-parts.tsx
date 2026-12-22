import { HelpCircle, ScrollText } from "lucide-react";
import { NUSH_PROGRAM } from "@/labs/nush-program";
import { ThemeMenu } from "@/components/site/theme-menu";
import { LinkSettingsButton } from "@/components/site/link-settings-button";
import { INSTRUCTION_PATH, sitePath } from "@/lib/site";

/* Спільні частини сторінок НУШ 10–12 */
export function NushHeaderBar({ sample, graph }: { sample?: string; graph?: string }) {
  return (
    <div className="relative mx-auto flex max-w-3xl items-center justify-between px-4 pt-4">
      <a href={import.meta.env.BASE_URL} title="На головну" className="inline-flex items-center gap-2 font-display text-sm font-semibold opacity-90 transition hover:opacity-100">
        <span className="flex size-7 items-center justify-center rounded-lg bg-white/15 text-xs font-bold">Ф</span>
        PhysLabs
      </a>
      <div className="flex items-center gap-2">
        <a
          href={sitePath(INSTRUCTION_PATH)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-9 items-center gap-2 rounded-full border border-current/25 bg-white/10 px-3 text-sm font-medium backdrop-blur transition hover:bg-white/20"
        >
          <HelpCircle className="size-4" />
          <span className="hidden sm:inline">Інструкція</span>
        </a>
        <LinkSettingsButton sampleSlug={sample} graphSlug={graph} />
        <ThemeMenu />
      </div>
    </div>
  );
}

export function ProgramNote() {
  return (
    <p className="flex gap-2.5 rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
      <ScrollText className="mt-0.5 size-4 shrink-0 text-accent" />
      <span>
        Перелік робіт — за орієнтовним переліком експериментальних робіт: {NUSH_PROGRAM.full}. Профільна середня освіта,
        академічне спрямування, {NUSH_PROGRAM.since}. Роботи, що збігаються з роботами старих програм, відкривають ті самі
        сторінки, але з номером і назвою за модельною програмою.
      </span>
    </p>
  );
}

