// Тестовий емулятор: як старий браузер (Chrome < 111) "бачить" CSS.
import postcss from "postcss";
import fs from "node:fs";
const BAD = /oklch\(|oklab\(|color-mix\(|in okl|rgb\(from/i;
const css = fs.readFileSync(0, "utf8");
const root = postcss.parse(css);
root.walkAtRules("supports", (at) => { if (/color-mix|oklch|oklab|lab\(|rgb\(from/.test(at.params) && !/^not|\bnot\s*\(\s*\(color:rgb\(from/.test(at.params)) at.remove(); });
root.walkDecls((d) => {
  if (!BAD.test(d.value)) return;
  if (d.prop.startsWith("--")) d.value = d.value.replace(/okl/g, "xokl").replace(/color-mix/g, "xcolor-mix");
  else d.remove();
});
process.stdout.write(root.toString());
