import { APP_VERSION, RELEASE_DATE } from "@/lib/version";

/**
 * Вузька фіксована плашка в правому нижньому куті: версія й дата релізу.
 * Не реагує на мишу (не заважає натискати кнопки під нею), не потрапляє
 * в PDF, DOCX і друк.
 */
export function VersionBadge() {
  return (
    <div
      data-html2canvas-ignore
      data-docx-skip
      aria-label={`Версія ${APP_VERSION}, реліз ${RELEASE_DATE}`}
      className="pointer-events-none fixed bottom-1 right-1 z-40 select-none rounded border border-border/70 bg-card/85 px-1.5 py-px font-mono text-[10px] leading-4 text-muted-foreground shadow-sm backdrop-blur print:hidden"
    >
      v{APP_VERSION} · {RELEASE_DATE}
    </div>
  );
}
