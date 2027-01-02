// Data model, latency discovery, percentiles, and protocol grouping for ha-latency-card.

const LAYOUTS = new Set(["ranking", "timeline", "protocols"]);

const num = (v) => {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

export function latencyTone(ms, warnMs = 150, alertMs = 400) {
  if (ms == null) return "idle";
  if (ms >= alertMs) return "alert";
  if (ms >= warnMs) return "amber";
  return "ok";
}

export function percentile(values = [], p = 0.5) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1));
  return Math.round(sorted[idx]);
}

const rows = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []);

const LATENCY = /(^|[^a-z])(latency|ping|rtt|response[ _]time|round[ _]trip([ _]time)?)([^a-z]|$)/;
// Not an object: minified, its « µs » key would be a bare name, which breaks the file when it is not read as UTF-8.
const TO_MS = new Map([["ms", 1], ["s", 1000], ["µs", 0.001], ["μs", 0.001]]);

// A measure in milliseconds, whatever the unit of the sensor.
const readMs = (st) => {
  const v = num(st?.state);
  const unit = st?.attributes?.unit_of_measurement;
  if (v == null || v < 0 || (unit && !TO_MS.has(unit))) return null;
  return v * (TO_MS.get(unit) ?? 1);
};

// The sensors that give a delay: by their name, in a unit of time or without one.
export function findLatency(hass) {
  const states = hass?.states || {};
  return Object.keys(states).filter((id) => {
    const attrs = states[id].attributes || {};
    if (!id.startsWith("sensor.") || (attrs.unit_of_measurement && !TO_MS.has(attrs.unit_of_measurement))) return false;
    if (!attrs.unit_of_measurement && num(states[id].state) == null) return false;
    const reg = hass.entities?.[id];
    if (reg?.hidden || reg?.hidden_by || reg?.entity_category) return false;
    return LATENCY.test(`${id} ${attrs.friendly_name || ""}`.toLowerCase());
  });
}

export function discoverDevices(hass, config = {}, found = null) {
  const states = hass?.states || {};
  const written = rows(config.devices);
  const ids = found ?? (Array.isArray(config.entities) && config.entities.length ? config.entities : findLatency(hass));
  const list = written.length ? written : ids.map((id) => ({ entity_id: id }));
  return list
    .map((d, idx) => {
      const st = states[d.entity_id];
      const ms = num(d.ms) ?? readMs(st);
      const id = d.entity_id || d.id || `dev-${idx}`;
      return {
        id,
        name: d.name || st?.attributes?.friendly_name || id,
        protocol: d.protocol || st?.attributes?.protocol || "",
        ms: ms == null ? null : Math.round(ms),
        tone: latencyTone(ms, num(config.warn_ms) ?? 150, num(config.alert_ms) ?? 400),
      };
    })
    .sort((a, b) => (b.ms ?? -1) - (a.ms ?? -1));
}

export function groupProtocols(devices = [], config = {}) {
  const map = new Map();
  for (const d of devices) {
    if (d.ms == null) continue;
    if (!map.has(d.protocol)) map.set(d.protocol, []);
    map.get(d.protocol).push(d.ms);
  }
  return [...map.entries()].map(([protocol, arr]) => {
    const avg = Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
    return { protocol, count: arr.length, avg, max: Math.max(...arr), tone: latencyTone(avg, num(config.warn_ms) ?? 150, num(config.alert_ms) ?? 400) };
  });
}

export function normalizeConfig(config = {}) {
  return {
    layout: LAYOUTS.has(config.layout) ? config.layout : "ranking",
    illustration: config.illustration !== false,
    illustration_theme: config.illustration_theme === "day" || config.illustration_theme === "night" ? config.illustration_theme : "auto",
    warn_ms: num(config.warn_ms) ?? 150,
    alert_ms: num(config.alert_ms) ?? 400,
    zoom: config.zoom !== false,
    title: config.title || "",
    entities: Array.isArray(config.entities) ? config.entities.filter(Boolean) : [],
    devices: rows(config.devices),
  };
}
