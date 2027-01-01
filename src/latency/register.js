import { pickerDefine } from "../card-picker.js";
import { LatencyCard } from "./card.js";
import { LatencyCardEditor } from "./editor.js";
import { LatencyMiniCard } from "./mini.js";

const LATENCY_CARD_VERSION = "__VERSION__";

pickerDefine("latency-card-editor", LatencyCardEditor);
for (const [type, Card] of [
  ["latency-card", LatencyCard],
  ["latency-mini-card", LatencyMiniCard],
]) {
  pickerDefine(type, Card);
  (window.customCards ??= []).push({
    type,
    version: LATENCY_CARD_VERSION,
    name: type === "latency-card" ? "Device Latency" : "Device Latency Mini",
    preview: true,
    description: "Measure the delay from a command to a reported state change and compare response times by device",
    documentationURL: "https://github.com/juju35/ha-latency-card",
  });
}

console.info(`%c HA-LATENCY-CARD %c v${LATENCY_CARD_VERSION} `, "background:#2563eb;color:#fff;font-weight:700", "");
