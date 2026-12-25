declare const __APP_VERSION__: string;
declare const __RELEASE_DATE__: string;

/** Версія сайту з package.json: "17.0.0" → "17", "17.1.0" → "17.1" */
const raw = typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "0.0.0";
export const APP_VERSION = raw.replace(/(\.0)+$/, "");
/** Дата й час релізу — момент збирання за Києвом, «25.12.2026 07:40» (або RELEASE_DATE) */
export const RELEASE_DATE = typeof __RELEASE_DATE__ === "string" ? __RELEASE_DATE__ : "";
