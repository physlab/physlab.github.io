/*
 * Параксіальна оптика тонких лінз (одиниці — сантиметри, оптична сила — дптр).
 * Лінза: положення x на оптичній осі, оптична сила D (F = 100 / D см), радіус оправи r.
 */

export type Lens = { x: number; D: number; r: number };
export type RayPt = { x: number; y: number };

/** Хід променя: старт (x0, y0) з нахилом u (dy/dx); повертає точки до xEnd. block — промінь затримано оправою */
export function traceRay(x0: number, y0: number, u: number, lenses: Lens[], xEnd: number): { pts: RayPt[]; blocked: boolean; u: number } {
  const pts: RayPt[] = [{ x: x0, y: y0 }];
  let x = x0, y = y0, s = u;
  for (const L of [...lenses].sort((a, b) => a.x - b.x)) {
    if (L.x <= x) continue;
    if (L.x > xEnd) break;
    y = y + s * (L.x - x);
    x = L.x;
    pts.push({ x, y });
    if (Math.abs(y) > L.r) return { pts, blocked: true, u: s };
    s = s - (y * L.D) / 100; // кут після тонкої лінзи: u' = u − y/F
  }
  pts.push({ x: xEnd, y: y + s * (xEnd - x) });
  return { pts, blocked: false, u: s };
}

/**
 * Зображення точкового предмета (x0, h) після системи лінз (параксіально):
 * xi — положення зображення (Infinity — промені паралельні), hi — висота, virtual — уявне
 * (зображення лежить перед останньою лінзою, тобто промені розходяться).
 */
export function imageOf(x0: number, h: number, lenses: Lens[]): { xi: number; hi: number; virtual: boolean; lastX: number } {
  const ls = [...lenses].sort((a, b) => a.x - b.x).filter((l) => l.x > x0);
  // два промені з вершини предмета: через центр першої лінзи і паралельно осі
  const end = (ls[ls.length - 1]?.x ?? x0) + 1;
  const a = traceRay(x0, h, 0, ls.map((l) => ({ ...l, r: 1e9 })), end);
  const b = traceRay(x0, h, ls[0] ? -h / (ls[0].x - x0) : 0, ls.map((l) => ({ ...l, r: 1e9 })), end);
  const ya = a.pts[a.pts.length - 1]!.y, yb = b.pts[b.pts.length - 1]!.y;
  const lastX = end;
  if (Math.abs(a.u - b.u) < 1e-9) return { xi: Infinity, hi: Infinity, virtual: false, lastX };
  const t = (yb - ya) / (a.u - b.u); // перетин: ya + ua t = yb + ub t
  const xi = lastX + t;
  const hi = ya + a.u * t;
  const lastLens = ls[ls.length - 1]?.x ?? x0;
  return { xi, hi, virtual: xi < lastLens, lastX };
}

/** Розмиття зображення на екрані: розкид висот кількох променів з вершини предмета (см) */
export function blurAt(x0: number, h: number, lenses: Lens[], xs: number): { y: number; spread: number; n: number } {
  const ls = [...lenses].sort((a, b) => a.x - b.x).filter((l) => l.x > x0 && l.x < xs);
  if (!ls.length) return { y: h, spread: 99, n: 0 };
  const first = ls[0]!;
  const ys: number[] = [];
  for (let k = -4; k <= 4; k++) {
    const target = (first.r * 0.9 * k) / 4;
    const r = traceRay(x0, h, (target - h) / (first.x - x0), ls, xs);
    if (!r.blocked) ys.push(r.pts[r.pts.length - 1]!.y);
  }
  if (!ys.length) return { y: 0, spread: 99, n: 0 };
  const mean = ys.reduce((p, c) => p + c, 0) / ys.length;
  return { y: mean, spread: Math.max(...ys) - Math.min(...ys), n: ys.length };
}
