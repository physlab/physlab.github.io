/**
 * Перетворення SVG на PNG (data-URL) для знімка PDF.
 *
 * html2canvas ненадійно малює вбудовані <svg> (особливо з style, aspect-ratio,
 * transform) і зовсім не малює їх, якщо батьківський блок прихований
 * (покроковий режим ООП, неактивна вкладка). Тому перед знімком схему
 * серіалізуємо з живого DOM (атрибути в SVG явні, розмір макета не потрібен)
 * і малюємо на <canvas>.
 *
 * Позначка в розмітці: <svg data-pdf-svg> (потрібні атрибути viewBox).
 */

export type SvgSnapshot = { dataUrl: string; aspect: number };

function parseViewBox(svg: SVGSVGElement): { w: number; h: number } | null {
  const vb = svg.viewBox?.baseVal;
  if (vb && vb.width > 0 && vb.height > 0) return { w: vb.width, h: vb.height };
  const w = Number(svg.getAttribute("width"));
  const h = Number(svg.getAttribute("height"));
  return w > 0 && h > 0 ? { w, h } : null;
}

export async function svgToPng(
  svg: SVGSVGElement,
  scale = 2,
): Promise<SvgSnapshot | null> {
  const size = parseViewBox(svg);
  if (!size) return null;

  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", String(size.w));
  copy.setAttribute("height", String(size.h));
  copy.removeAttribute("style");
  copy.removeAttribute("class");
  // інтерактивні атрибути картинці не потрібні
  copy.removeAttribute("role");
  copy.removeAttribute("aria-label");

  const xml = new XMLSerializer().serializeToString(copy);
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;

  const img = await new Promise<HTMLImageElement | null>((resolve) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => resolve(null);
    el.src = url;
  });
  if (!img) return null;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(size.w * scale);
  canvas.height = Math.round(size.h * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { dataUrl: canvas.toDataURL("image/png"), aspect: size.w / size.h };
}

/**
 * Знімки всіх <svg data-pdf-svg> сторінки. Кожному SVG ставиться номер у
 * атрибуті data-pdf-svg (копія для html2canvas його успадковує), тож
 * зіставлення з копією йде за номером, а не за порядком: частина SVG
 * (напр., сама модель в ООП) лежить у блоці data-html2canvas-ignore і в копію
 * не потрапляє.
 */
export async function snapshotPdfSvgs(
  root: ParentNode,
): Promise<Map<string, SvgSnapshot | null>> {
  const list = Array.from(
    root.querySelectorAll<SVGSVGElement>("svg[data-pdf-svg]"),
  );
  list.forEach((s, i) => s.setAttribute("data-pdf-svg", String(i)));
  const snaps = await Promise.all(list.map((s) => svgToPng(s)));
  return new Map(list.map((_, i) => [String(i), snaps[i] ?? null]));
}

/** У копії сторінки заміняє кожен <svg data-pdf-svg="N"> на <img> зі знімка N */
export function applySvgSnapshots(
  clonedDoc: Document,
  snaps: Map<string, SvgSnapshot | null>,
): void {
  clonedDoc
    .querySelectorAll<SVGSVGElement>("svg[data-pdf-svg]")
    .forEach((svg) => {
      const snap = snaps.get(svg.getAttribute("data-pdf-svg") ?? "");
      if (!snap) return;
      const img = clonedDoc.createElement("img");
      img.src = snap.dataUrl;
      img.alt = svg.getAttribute("aria-label") ?? "";
      img.setAttribute("data-pdf-svg-img", "");
      img.style.display = "block";
      img.style.width = "100%";
      img.style.height = "auto";
      img.style.aspectRatio = String(snap.aspect);
      svg.replaceWith(img);
    });
}
