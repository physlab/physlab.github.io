/**
 * Запасні кольори для старих браузерів (Chrome/Edge < 111, Safari < 16.4,
 * Firefox < 113 — напр. Chrome 109, остання версія для Windows 7/8.1).
 *
 * Tailwind CSS 4 записує кольори як oklch(...) і змішує їх через
 * color-mix(...). Старі браузери цього не розуміють і відкидають — сторінка
 * (і PDF-знімок з неї) виходить без кольорів. Плагін обробляє вже
 * зібраний CSS:
 *
 * 1) змінні-кольори (--primary: oklch(...)) отримують звичайне значення
 *    rgb(...), а оригінал oklch повертається для сучасних браузерів у блоці
 *    @supports (color: oklch(0 0 0)) — тож нові браузери бачать рівно те
 *    саме, що й раніше;
 * 2) для кожної такої змінної додається --назва-rgb: R G B (лише для
 *    запасних значень);
 * 3) звичайні властивості з oklch(...) отримують перед собою копію з rgb(...);
 * 4) напівпрозорі відтінки (bg-primary/10 → color-mix(...)) мають у Tailwind
 *    запасне значення без прозорості (суцільний колір). Його замінюємо на
 *    rgb(var(--primary-rgb) / 10%), а сучасні браузери, як і раніше,
 *    використовують color-mix з блоку @supports.
 *
 * Сучасні браузери: усі нові оголошення стоять ПЕРЕД оригінальними або в
 * гілках, які вони перекривають, тож відображення не змінюється.
 */
import postcss from "postcss";

const OK_RE = /okl(?:ch|ab)\(([^()]*)\)/gi;
const HAS_OK = /okl(?:ch|ab)\(/i;

function num(tok, pctScale = 1) {
  if (tok === undefined || tok === "none") return 0;
  if (tok.endsWith("%")) return (parseFloat(tok) / 100) * pctScale;
  return parseFloat(tok);
}

function hue(tok) {
  if (!tok || tok === "none") return 0;
  if (tok.endsWith("deg")) return parseFloat(tok);
  if (tok.endsWith("rad")) return (parseFloat(tok) * 180) / Math.PI;
  if (tok.endsWith("turn")) return parseFloat(tok) * 360;
  return parseFloat(tok);
}

const enc = (x) => {
  const v = x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, v)) * 255);
};

/** "oklch(L C H / A)" або "oklab(L a b / A)" → {r,g,b,a} у sRGB */
function okToRgb(fn, args) {
  const [main, alphaTok] = args.split("/").map((s) => s.trim());
  const t = main.split(/\s+/);
  const L = num(t[0]);
  let a, b;
  if (fn === "oklch") {
    const C = num(t[1], 0.4);
    const h = (hue(t[2]) * Math.PI) / 180;
    a = C * Math.cos(h);
    b = C * Math.sin(h);
  } else {
    a = num(t[1], 0.4);
    b = num(t[2], 0.4);
  }
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const alpha = alphaTok === undefined ? 1 : num(alphaTok);
  return {
    r: enc(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: enc(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: enc(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
    a: Math.round(Math.min(1, Math.max(0, alpha)) * 1000) / 1000,
  };
}

const rgbStr = ({ r, g, b, a }) => (a >= 1 ? `rgb(${r} ${g} ${b})` : `rgb(${r} ${g} ${b} / ${a})`);

/** Замінює всі oklch()/oklab() у значенні на rgb() */
function convertValue(value) {
  return value.replace(OK_RE, (m, args) => rgbStr(okToRgb(m.slice(0, 5).toLowerCase(), args)));
}

const NAMED = { white: "255 255 255", black: "0 0 0" };

/** Значення змінної — один колір? Повертає "R G B" або null */
function tripletOf(value) {
  const v = value.trim();
  let m = /^okl(ch|ab)\(([^()]*)\)$/i.exec(v);
  if (m) {
    const c = okToRgb(`okl${m[1].toLowerCase()}`, m[2]);
    return `${c.r} ${c.g} ${c.b}`;
  }
  m = /^#([0-9a-f]{3,8})$/i.exec(v);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = h.split("").map((c) => c + c).join("");
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(" ");
  }
  m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(v);
  if (m) return `${m[1]} ${m[2]} ${m[3]}`;
  if (NAMED[v.toLowerCase()]) return NAMED[v.toLowerCase()];
  return null;
}

const VAR_ONLY = /^var\(\s*(--[\w-]+)\s*\)$/;
const MIX_RE =
  /color-mix\(\s*in\s+okl(?:ab|ch)\s*,\s*(var\(\s*--[\w-]+\s*\)|okl(?:ch|ab)\([^()]*\)|#[0-9a-f]{3,8}|currentcolor)\s+([\d.]+%|calc\([^;]*?\))\s*,\s*transparent\s*\)/gi;

function insideColorSupports(node) {
  for (let p = node.parent; p; p = p.parent) {
    if (p.type === "atrule" && p.name === "supports" && /color-mix|oklch|oklab|lab\(/.test(p.params))
      return true;
  }
  return false;
}

export function legacyColorsPostcss() {
  return {
    postcssPlugin: "physlab-legacy-colors",
    OnceExit(root) {
      // ---- 0) які змінні є кольорами ----
      const colorVars = new Set();
      root.walkDecls((d) => {
        if (d.prop.startsWith("--") && !insideColorSupports(d) && tripletOf(d.value) && HAS_OK.test(d.value))
          colorVars.add(d.prop);
      });
      // ланцюжки --color-primary: var(--primary)
      let grew = true;
      const chains = [];
      root.walkDecls((d) => {
        const m = d.prop.startsWith("--") && VAR_ONLY.exec(d.value.trim());
        if (m) chains.push([d.prop, m[1]]);
      });
      while (grew) {
        grew = false;
        for (const [a, b] of chains)
          if (colorVars.has(b) && !colorVars.has(a)) {
            colorVars.add(a);
            grew = true;
          }
      }

      // ---- 1–2) змінні: rgb + --x-rgb, оригінал — у @supports ----
      root.walkRules((rule) => {
        if (insideColorSupports(rule)) return;
        const originals = [];
        rule.each((d) => {
          if (d.type !== "decl" || !d.prop.startsWith("--")) return;
          if (colorVars.has(d.prop)) {
            const v = d.value.trim();
            const vm = VAR_ONLY.exec(v);
            const trip = vm ? `var(${vm[1]}-rgb)` : tripletOf(v);
            if (trip) d.cloneAfter({ prop: `${d.prop}-rgb`, value: trip });
          }
          if (HAS_OK.test(d.value)) {
            originals.push(d.clone());
            d.value = convertValue(d.value);
          }
        });
        if (originals.length) {
          const sup = postcss.atRule({ name: "supports", params: "(color: oklch(0 0 0))" });
          const r = postcss.rule({ selector: rule.selector });
          originals.forEach((o) => r.append(o));
          sup.append(r);
          rule.after(sup);
        }
      });

      // ---- 3) звичайні властивості з oklch ----
      root.walkDecls((d) => {
        if (d.prop.startsWith("--") || insideColorSupports(d) || !HAS_OK.test(d.value)) return;
        if (/color-mix\(/i.test(d.value)) return; // див. крок 4
        d.cloneBefore({ value: convertValue(d.value) });
      });

      // ---- 4) напівпрозорі відтінки color-mix ----
      const mixFallback = (value) => {
        let ok = true;
        const out = value.replace(MIX_RE, (_m, color, pct) => {
          const p = pct;
          const vm = /var\(\s*(--[\w-]+)\s*\)/.exec(color);
          if (vm) {
            if (!colorVars.has(vm[1])) {
              ok = false;
              return _m;
            }
            return `rgb(var(${vm[1]}-rgb) / ${p})`;
          }
          const trip = tripletOf(color);
          if (!trip) {
            ok = false;
            return _m;
          }
          return `rgb(${trip} / ${p})`;
        });
        if (/color-mix\(|okl(?:ch|ab)\(/i.test(out)) ok = false;
        return ok ? out : null;
      };
      root.walkAtRules("supports", (at) => {
        if (!/color-mix/.test(at.params)) return;
        at.each((rule) => {
          if (rule.type !== "rule") return;
          rule.each((d) => {
            if (d.type !== "decl" || !/color-mix\(/i.test(d.value)) return;
            const fb = mixFallback(d.value);
            if (!fb) return;
            // запасне правило Tailwind стоїть безпосередньо перед @supports
            let prev = at.prev();
            let target = null;
            if (prev && prev.type === "rule" && prev.selector === rule.selector) {
              prev.each((pd) => {
                if (pd.type === "decl" && pd.prop === d.prop) target = pd;
              });
            }
            if (target) target.value = fb;
            else at.before(postcss.rule({ selector: rule.selector }).append({ prop: d.prop, value: fb }));
          });
        });
      });
    },
  };
}
legacyColorsPostcss.postcss = true;

/** Vite-плагін: обробляє готові .css-файли збірки */
export function legacyColors() {
  return {
    name: "physlab-legacy-colors",
    apply: "build",
    enforce: "post",
    async generateBundle(_opts, bundle) {
      for (const f of Object.values(bundle)) {
        if (f.type !== "asset" || !f.fileName.endsWith(".css")) continue;
        const src = typeof f.source === "string" ? f.source : new TextDecoder().decode(f.source);
        const res = await postcss([legacyColorsPostcss()]).process(src, { from: undefined });
        f.source = res.css;
      }
    },
  };
}

export { okToRgb, convertValue, tripletOf };
