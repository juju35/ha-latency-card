import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { bundle } from "../scripts/bundle.mjs";

export const source = bundle("src/index.js");
export const distCode = readFileSync(new URL("../dist/latency-card.js", import.meta.url), "utf8");

const file = new URL(`../report/assembled-${process.pid}.mjs`, import.meta.url);
mkdirSync(new URL(".", file), { recursive: true });
writeFileSync(
  file,
  `
const HTMLElement = class {};
const customElements = { define() {} };
const window = {};
const document = { addEventListener() {}, removeEventListener() {} };
${source}
export {
  latencyTone,
  percentile,
  discoverDevices,
  groupProtocols,
  normalizeConfig,
  latencyScene,
  LT_CSS,
  STRINGS,
  LatencyCard,
  LatencyMiniCard,
  LatencyCardEditor,
};
`,
);
export const mod = await import(file.href);
