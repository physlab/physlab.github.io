import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Camera,
  Circle,
  Eraser,
  LineChart,
  PenLine,
  Slash,
  Trash2,
  Undo2,
  Wand2,
} from "lucide-react";
import { ImageCanvas, useLabField } from "./lab-form";
import { useOopLevel } from "./oop-context";

/* ------------------------------------------------------------------ */
/*  Режими побудови графіка                                            */
/* ------------------------------------------------------------------ */

/**
 * - auto   — графік будується автоматично за таблицею (як раніше);
 * - manual — учень будує графік сам на «міліметрівці» вбудованими інструментами;
 * - photo  — учень будує графік на аркуші й додає фото.
 *
 * Режим обирає вчитель у списку робіт; він передається в покликанні
 * параметром ?graph=manual (або photo). Без параметра — auto.
 */
export type GraphMode = "auto" | "manual" | "photo";

export const GRAPH_MODES: { id: GraphMode; label: string; short: string }[] = [
  { id: "auto", label: "Автопобудова графіка", short: "Авто" },
  { id: "manual", label: "Учень будує графік на сайті", short: "Вручну" },
  { id: "photo", label: "Фото графіка з аркуша", short: "Фото" },
];

export function parseGraphMode(v: unknown): GraphMode {
  return v === "manual" || v === "photo" ? v : "auto";
}

const GraphModeContext = createContext<GraphMode>("auto");
export const GraphModeProvider = GraphModeContext.Provider;
export function useGraphMode() {
  return useContext(GraphModeContext);
}

/* ------------------------------------------------------------------ */
/*  <GraphTask> — обгортка навколо графіка в бланку роботи             */
/* ------------------------------------------------------------------ */

type Axis = {
  /** Підпис осі з одиницями: "Температура t, °C" */
  label: string;
  /** Межі осі за замовчуванням (учень може змінити) */
  min?: number;
  max?: number;
};

/**
 * Графік у роботі. Усередину кладеться автоматичний графік (Chart.js тощо),
 * він показується лише в режимі «Авто».
 *
 *   <GraphTask id="graph_Rt" x={{ label: "t, °C", min: 0, max: 100 }}
 *              y={{ label: "R, кОм", min: 0, max: 2 }}>
 *     <ResistanceTemperatureChart />
 *   </GraphTask>
 *
 * Не забудьте в описі роботи поставити `graph: true` — тоді в списку робіт
 * з'явиться перемикач режиму.
 */
export function GraphTask({
  id,
  x,
  y,
  children,
}: {
  /** Унікальний id у межах роботи (під ним зберігається намальований графік) */
  id: string;
  x: Axis;
  y: Axis;
  children: ReactNode;
}) {
  const oop = useOopLevel();
  const chosen = useGraphMode();
  // ООП, рівні 4–5: графік завжди будується автоматично
  const mode: GraphMode = oop >= 4 ? "auto" : chosen;
  // Для DOCX-бланка: замість графіка — порожня «міліметрівка» з цими осями
  const docx = {
    "data-docx": "graph",
    "data-x-label": x.label,
    "data-y-label": y.label,
    "data-x-min": x.min ?? 0,
    "data-x-max": x.max ?? 10,
    "data-y-min": y.min ?? 0,
    "data-y-max": y.max ?? 10,
  };

  if (mode === "photo") {
    return (
      <div className="space-y-3" {...docx}>
        <ModeNote icon={<Camera className="size-4" />}>
          Побудуйте графік на аркуші в клітинку (або на міліметровому папері):
          підпишіть осі ({x.label}; {y.label}), позначте масштаб, нанесіть
          точки з таблиці та проведіть лінію. Сфотографуйте графік так, щоб
          було видно всі підписи, і додайте фото нижче.
        </ModeNote>
        <ImageCanvas
          label="Фото графіка, побудованого на аркуші"
          height={300}
          minHeight={200}
          maxImages={3}
        />
      </div>
    );
  }

  if (mode === "manual") {
    return (
      <div className="space-y-3" {...docx}>
        <ModeNote icon={<PenLine className="size-4" />}>
          Побудуйте графік самостійно: задайте межі осей, інструментом
          «Точка» нанесіть точки з таблиці, потім проведіть пряму чи плавну
          криву. Під полотном видно координати курсора — це допоможе точно
          ставити точки й зчитувати значення з графіка.
        </ModeNote>
        <GraphEditor id={id} x={x} y={y} />
      </div>
    );
  }

  return (
    <div className="space-y-3" {...docx}>
      <ModeNote icon={<Wand2 className="size-4" />}>
        {oop >= 4
          ? "Графік будується сам за вашими числами з таблиці. Подивіться на нього уважно."
          : "Графік нижче будується автоматично за даними з таблиці — порівняйте його зі своїм."}
      </ModeNote>
      {children}
    </div>
  );
}

function ModeNote({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <p className="flex gap-2.5 rounded-xl bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-muted-foreground">
      <span className="mt-0.5 shrink-0 text-accent">{icon}</span>
      <span>{children}</span>
    </p>
  );
}

/* ------------------------------------------------------------------ */
/*  Редактор графіка                                                   */
/* ------------------------------------------------------------------ */

type P = { x: number; y: number };
type Item =
  | { kind: "point"; p: P }
  | { kind: "line"; a: P; b: P }
  | { kind: "curve"; pts: P[] };
type Axes = { xMin: number; xMax: number; yMin: number; yMax: number };
type GraphState = { axes: Axes; items: Item[] };
type Tool = "point" | "line" | "curve" | "eraser";

const TOOLS: { id: Tool; label: string; icon: ReactNode; hint: string }[] = [
  { id: "point", label: "Точка", icon: <Circle className="size-4" />, hint: "Торкніться, щоб поставити точку. Точку можна перетягнути." },
  { id: "line", label: "Пряма", icon: <Slash className="size-4" />, hint: "Проведіть пальцем/мишею: пряма пройде через початок і кінець руху та продовжиться до країв." },
  { id: "curve", label: "Крива", icon: <LineChart className="size-4" />, hint: "Ведіть пальцем/мишею — буде плавна крива." },
  { id: "eraser", label: "Гумка", icon: <Eraser className="size-4" />, hint: "Торкніться точки чи лінії, щоб її стерти." },
];

const PAD = { l: 58, r: 14, t: 14, b: 46 };
const COLORS = {
  paper: "#ffffff",
  minor: "#f3c9a8",
  major: "#e39b6b",
  axis: "#1f2937",
  text: "#374151",
  point: "#1d4ed8",
  line: "#dc2626",
  curve: "#047857",
};

function niceStep(range: number, target: number): number {
  const raw = range / Math.max(1, target);
  const pow = 10 ** Math.floor(Math.log10(raw));
  const n = raw / pow;
  const nice = n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10;
  return nice * pow;
}

/** Підпис поділки: стільки знаків після коми, скільки потрібно для кроку */
function fmt(v: number, step: number): string {
  const digits = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
  const s = v.toFixed(Math.min(6, digits));
  return (Number(s) === 0 ? "0" : s).replace(".", ",");
}

function num(v: number): string {
  return String(+v.toPrecision(6)).replace(".", ",");
}

function defaultAxes(x: Axis, y: Axis): Axes {
  return {
    xMin: x.min ?? 0,
    xMax: x.max ?? 10,
    yMin: y.min ?? 0,
    yMax: y.max ?? 10,
  };
}

function GraphEditor({ id, x, y }: { id: string; x: Axis; y: Axis }) {
  const [raw, setRaw] = useLabField(id);
  const state: GraphState = useMemo(() => {
    try {
      const parsed = JSON.parse(raw) as GraphState;
      if (parsed?.axes && Array.isArray(parsed.items)) return parsed;
    } catch {
      /* порожнє поле */
    }
    return { axes: defaultAxes(x, y), items: [] };
  }, [raw, x, y]);

  const [history, setHistory] = useState<GraphState[]>([]);
  const commit = useCallback(
    (next: GraphState) => {
      setHistory((h) => [...h.slice(-40), state]);
      setRaw(JSON.stringify(next));
    },
    [state, setRaw],
  );
  const undo = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory((h) => h.slice(0, -1));
    setRaw(JSON.stringify(prev));
  };

  const [tool, setTool] = useState<Tool>("point");
  const [cursor, setCursor] = useState<P | null>(null);
  const [draft, setDraft] = useState<Item | null>(null);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 640, h: 440 });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const w = Math.max(260, Math.round(el.clientWidth));
      setSize({ w, h: Math.round(Math.min(520, Math.max(300, w * 0.72))) });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { axes } = state;
  const plotW = size.w - PAD.l - PAD.r;
  const plotH = size.h - PAD.t - PAD.b;
  const toPx = useCallback(
    (p: P): P => ({
      x: PAD.l + ((p.x - axes.xMin) / (axes.xMax - axes.xMin)) * plotW,
      y: PAD.t + (1 - (p.y - axes.yMin) / (axes.yMax - axes.yMin)) * plotH,
    }),
    [axes, plotW, plotH],
  );
  const toWorld = useCallback(
    (px: P): P => ({
      x: axes.xMin + ((px.x - PAD.l) / plotW) * (axes.xMax - axes.xMin),
      y: axes.yMin + (1 - (px.y - PAD.t) / plotH) * (axes.yMax - axes.yMin),
    }),
    [axes, plotW, plotH],
  );

  /* ---------- малювання ---------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = size.w * dpr;
    canvas.height = size.h * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(0, 0, size.w, size.h);

    const xStep = niceStep(axes.xMax - axes.xMin, plotW / 70);
    const yStep = niceStep(axes.yMax - axes.yMin, plotH / 50);

    // «Міліметрівка»: дрібна сітка (1/5 кроку) і основна
    const minorGrid = (stepX: number, stepY: number) => {
      ctx.strokeStyle = COLORS.minor;
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      for (let v = Math.ceil(axes.xMin / stepX) * stepX; v <= axes.xMax; v += stepX) {
        const px = Math.round(toPx({ x: v, y: 0 }).x) + 0.5;
        ctx.moveTo(px, PAD.t);
        ctx.lineTo(px, PAD.t + plotH);
      }
      for (let v = Math.ceil(axes.yMin / stepY) * stepY; v <= axes.yMax; v += stepY) {
        const py = Math.round(toPx({ x: 0, y: v }).y) + 0.5;
        ctx.moveTo(PAD.l, py);
        ctx.lineTo(PAD.l + plotW, py);
      }
      ctx.stroke();
    };
    minorGrid(xStep / 5, yStep / 5);
    // Основна сітка: вертикальні лінії з кроком xStep, горизонтальні — yStep
    ctx.strokeStyle = COLORS.major;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let v = Math.ceil(axes.xMin / xStep) * xStep; v <= axes.xMax + xStep * 1e-6; v += xStep) {
      const px = Math.round(toPx({ x: v, y: 0 }).x) + 0.5;
      ctx.moveTo(px, PAD.t);
      ctx.lineTo(px, PAD.t + plotH);
    }
    for (let v = Math.ceil(axes.yMin / yStep) * yStep; v <= axes.yMax + yStep * 1e-6; v += yStep) {
      const py = Math.round(toPx({ x: 0, y: v }).y) + 0.5;
      ctx.moveTo(PAD.l, py);
      ctx.lineTo(PAD.l + plotW, py);
    }
    ctx.stroke();

    // Осі (по нижньому та лівому краю поля)
    ctx.strokeStyle = COLORS.axis;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(PAD.l, PAD.t - 6);
    ctx.lineTo(PAD.l, PAD.t + plotH);
    ctx.lineTo(PAD.l + plotW + 6, PAD.t + plotH);
    ctx.stroke();

    // Підписи поділок
    ctx.fillStyle = COLORS.text;
    ctx.font = "11px Manrope, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let v = Math.ceil(axes.xMin / xStep) * xStep; v <= axes.xMax + xStep * 1e-6; v += xStep) {
      ctx.fillText(fmt(v, xStep), toPx({ x: v, y: 0 }).x, PAD.t + plotH + 5);
    }
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let v = Math.ceil(axes.yMin / yStep) * yStep; v <= axes.yMax + yStep * 1e-6; v += yStep) {
      ctx.fillText(fmt(v, yStep), PAD.l - 6, toPx({ x: 0, y: v }).y);
    }
    // Назви осей
    ctx.font = "600 12px Manrope, system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(x.label, PAD.l + plotW, size.h - 6);
    ctx.save();
    ctx.translate(14, PAD.t);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText(y.label, 0, 0);
    ctx.restore();

    // Об'єкти учня (обрізані полем графіка)
    ctx.save();
    ctx.beginPath();
    ctx.rect(PAD.l, PAD.t, plotW, plotH);
    ctx.clip();
    const items = draft ? [...state.items, draft] : state.items;
    for (const it of items) {
      if (it.kind === "line") {
        const a = toPx(it.a);
        const b = toPx(it.b);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const k = (size.w + size.h) * 2 / len;
        ctx.strokeStyle = COLORS.line;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(a.x - dx * k, a.y - dy * k);
        ctx.lineTo(b.x + dx * k, b.y + dy * k);
        ctx.stroke();
        for (const h of [a, b]) {
          ctx.fillStyle = COLORS.paper;
          ctx.strokeStyle = COLORS.line;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(h.x, h.y, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else if (it.kind === "curve" && it.pts.length > 1) {
        const pts = it.pts.map(toPx);
        ctx.strokeStyle = COLORS.curve;
        ctx.lineWidth = 2.2;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) / 2;
          const my = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);
        ctx.stroke();
      }
    }
    for (const it of items) {
      if (it.kind !== "point") continue;
      const p = toPx(it.p);
      ctx.fillStyle = COLORS.point;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Перехрестя курсора (на екрані, у PDF — немає курсора)
    if (cursor && tool !== "eraser") {
      const c = toPx(cursor);
      ctx.strokeStyle = "rgba(29,78,216,.35)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(c.x, PAD.t);
      ctx.lineTo(c.x, PAD.t + plotH);
      ctx.moveTo(PAD.l, c.y);
      ctx.lineTo(PAD.l + plotW, c.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [state, draft, size, axes, plotW, plotH, toPx, cursor, tool, x.label, y.label]);

  /* ---------- взаємодія ---------- */
  const drag = useRef<
    | { type: "move-point"; index: number }
    | { type: "move-handle"; index: number; end: "a" | "b" }
    | { type: "line"; start: P }
    | { type: "curve"; pts: P[] }
    | null
  >(null);

  const localPx = (e: React.PointerEvent): P => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const inside = (px: P) =>
    px.x >= PAD.l - 4 && px.x <= PAD.l + plotW + 4 && px.y >= PAD.t - 4 && px.y <= PAD.t + plotH + 4;
  const clampWorld = (p: P): P => ({
    x: Math.min(axes.xMax, Math.max(axes.xMin, p.x)),
    y: Math.min(axes.yMax, Math.max(axes.yMin, p.y)),
  });

  /** Найближчий об'єкт до точки на екрані (для гумки й перетягування) */
  const hitTest = (px: P, radius: number) => {
    let best: { index: number; d: number; end?: "a" | "b" } | null = null;
    state.items.forEach((it, index) => {
      let d = Infinity;
      let end: "a" | "b" | undefined;
      if (it.kind === "point") d = dist(px, toPx(it.p));
      else if (it.kind === "line") {
        const a = toPx(it.a);
        const b = toPx(it.b);
        const da = dist(px, a);
        const db = dist(px, b);
        if (Math.min(da, db) <= radius) {
          d = Math.min(da, db) - 0.01;
          end = da < db ? "a" : "b";
        } else d = distToLine(px, a, b);
      } else if (it.kind === "curve") {
        d = Math.min(...it.pts.map((p) => dist(px, toPx(p))));
      }
      if (d <= radius && (!best || d < best.d)) best = { index, d, end };
    });
    return best as { index: number; d: number; end?: "a" | "b" } | null;
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const px = localPx(e);
    if (!inside(px)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const w = clampWorld(toWorld(px));
    const touch = e.pointerType === "touch";
    const hit = hitTest(px, touch ? 18 : 10);

    if (tool === "eraser") {
      if (hit) commit({ ...state, items: state.items.filter((_, i) => i !== hit.index) });
      return;
    }
    if (hit && (tool === "point" || tool === "line")) {
      const it = state.items[hit.index];
      if (it.kind === "point") {
        setHistory((h) => [...h.slice(-40), state]);
        drag.current = { type: "move-point", index: hit.index };
        return;
      }
      if (it.kind === "line" && hit.end) {
        setHistory((h) => [...h.slice(-40), state]);
        drag.current = { type: "move-handle", index: hit.index, end: hit.end };
        return;
      }
    }
    if (tool === "point") {
      commit({ ...state, items: [...state.items, { kind: "point", p: w }] });
    } else if (tool === "line") {
      drag.current = { type: "line", start: w };
      setDraft({ kind: "line", a: w, b: w });
    } else if (tool === "curve") {
      drag.current = { type: "curve", pts: [w] };
      setDraft({ kind: "curve", pts: [w] });
    }
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const px = localPx(e);
    const w = clampWorld(toWorld(px));
    setCursor(inside(px) ? w : null);
    const d = drag.current;
    if (!d) return;
    if (d.type === "move-point") {
      const items = state.items.slice();
      items[d.index] = { kind: "point", p: w };
      setRaw(JSON.stringify({ ...state, items }));
    } else if (d.type === "move-handle") {
      const items = state.items.slice();
      const it = items[d.index];
      if (it.kind === "line") items[d.index] = { ...it, [d.end]: w };
      setRaw(JSON.stringify({ ...state, items }));
    } else if (d.type === "line") {
      setDraft({ kind: "line", a: d.start, b: w });
    } else if (d.type === "curve") {
      const last = d.pts[d.pts.length - 1];
      if (dist(toPx(last), px) > 5) {
        d.pts.push(w);
        setDraft({ kind: "curve", pts: [...d.pts] });
      }
    }
  };

  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.type === "line" && draft?.kind === "line") {
      if (dist(toPx(draft.a), toPx(draft.b)) > 12) {
        commit({ ...state, items: [...state.items, draft] });
      }
    } else if (d.type === "curve" && d.pts.length > 2) {
      commit({ ...state, items: [...state.items, { kind: "curve", pts: d.pts }] });
    }
    setDraft(null);
  };

  const setAxis = (key: keyof Axes, value: string) => {
    const v = parseFloat(value.replace(",", "."));
    if (!Number.isFinite(v)) return;
    const next = { ...axes, [key]: v };
    if (next.xMax <= next.xMin || next.yMax <= next.yMin) return;
    setRaw(JSON.stringify({ ...state, axes: next }));
  };

  const activeHint = TOOLS.find((t) => t.id === tool)?.hint;

  return (
    <div className="space-y-3">
      <div className="pdf-hide flex flex-wrap items-center gap-1.5" role="toolbar" aria-label="Інструменти графіка">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTool(t.id)}
            aria-pressed={tool === t.id}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition ${
              tool === t.id
                ? "border-transparent bg-gradient-accent text-accent-foreground shadow-card"
                : "border-border bg-card text-foreground hover:bg-muted"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
        <span className="mx-1 hidden h-6 w-px bg-border sm:block" />
        <button
          type="button"
          onClick={undo}
          disabled={!history.length}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm text-foreground transition hover:bg-muted disabled:opacity-40"
        >
          <Undo2 className="size-4" /> Скасувати
        </button>
        <button
          type="button"
          onClick={() => state.items.length && commit({ ...state, items: [] })}
          disabled={!state.items.length}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm text-foreground transition hover:bg-muted disabled:opacity-40"
        >
          <Trash2 className="size-4" /> Очистити
        </button>
      </div>

      <details className="pdf-hide rounded-xl border border-border bg-surface px-3 py-2 text-sm">
        <summary className="cursor-pointer font-medium text-foreground">
          Масштаб осей: по горизонталі {num(axes.xMin)} … {num(axes.xMax)}, по
          вертикалі {num(axes.yMin)} … {num(axes.yMax)} (змінити)
        </summary>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(
            [
              ["xMin", `${x.label}: від`],
              ["xMax", `${x.label}: до`],
              ["yMin", `${y.label}: від`],
              ["yMax", `${y.label}: до`],
            ] as [keyof Axes, string][]
          ).map(([key, label]) => (
            <label key={key} className="flex flex-col gap-1 text-xs text-muted-foreground">
              {label}
              <input
                type="text"
                inputMode="decimal"
                defaultValue={String(axes[key]).replace(".", ",")}
                onBlur={(e) => setAxis(key, e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                className="rounded-md border border-input bg-background px-2 py-1.5 text-base text-foreground sm:text-sm"
              />
            </label>
          ))}
        </div>
      </details>

      <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-border bg-white">
        <canvas
          ref={canvasRef}
          data-graph-canvas
          style={{ width: size.w, height: size.h, touchAction: "none", display: "block" }}
          className={tool === "eraser" ? "cursor-not-allowed" : "cursor-crosshair"}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={() => setCursor(null)}
          aria-label={`Поле для побудови графіка: ${y.label} від ${x.label}`}
          role="img"
        />
      </div>
      <div className="pdf-hide flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
        <span>{activeHint}</span>
        <span className="font-mono tabular-nums">
          {cursor ? `${x.label.split(",")[0]} = ${cursor.x.toFixed(2)}; ${y.label.split(",")[0]} = ${cursor.y.toFixed(3)}` : " "}
        </span>
      </div>
    </div>
  );
}

function dist(a: P, b: P) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Відстань від точки до нескінченної прямої через a і b */
function distToLine(p: P, a: P, b: P) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) return dist(p, a);
  return Math.abs(dy * p.x - dx * p.y + b.x * a.y - b.y * a.x) / len;
}
