// Номер версії (з package.json) і дата й час релізу (момент збирання, за Києвом)
// для плашки в правому нижньому куті сторінок.
import fs from "node:fs";

export function appVersionDefine() {
  const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const date = new Intl.DateTimeFormat("uk-UA", {
    timeZone: "Europe/Kyiv",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(new Date())
    .replace(",", "");
  return {
    __APP_VERSION__: JSON.stringify(pkg.version ?? "0.0.0"),
    __RELEASE_DATE__: JSON.stringify(process.env.RELEASE_DATE || date),
  };
}
