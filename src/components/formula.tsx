import { memo, useLayoutEffect, useMemo, useRef } from "react";
import katex from "katex";

/**
 * Формула в окремому рядку (KaTeX, displayMode).
 *
 * На вузьких екранах довга формула не вміщається в ширину картки й
 * розпирає сторінку вбік. Тому формула автоматично зменшується до ширини
 * контейнера (але не дрібніше 60 % — далі вона гортається вбік).
 * Так само вона поводиться й у PDF.
 */
function FormulaInner({ math }: { math: string }) {
  const html = useMemo(
    () =>
      katex.renderToString(math, {
        throwOnError: false,
        displayMode: true,
      }),
    [math],
  );

  const boxRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const inner = innerRef.current;
    if (!box || !inner || typeof ResizeObserver === "undefined") return;

    const fit = () => {
      inner.style.fontSize = "";
      const available = box.clientWidth;
      const needed = inner.scrollWidth;
      if (needed > available && available > 0) {
        const ratio = Math.max(0.6, (available - 2) / needed);
        inner.style.fontSize = `${ratio}em`;
      }
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [html]);

  return (
    <div ref={boxRef} className="formula-box max-w-full overflow-x-auto">
      <div ref={innerRef} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

export const Formula = memo(FormulaInner);
