// Data model, latency discovery, percentiles, and protocol grouping for ha-latency-card.

const LAYOUTS = new Set(["ranking", "timeline", "protocols"]);

const num = (v) => {
  if (v == null || v === "unavailable" || v === "unknown") return null;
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

export function discoverDevices(hass, config = {}, measured = {}) {
  const warnMs = num(config.warn_ms) ?? 150;
  const alertMs = num(config.alert_ms) ?? 400;
  const toDevice = (id, name, protocol, ms) => ({
    id,
    name,
    protocol,
    ms: ms != null ? Math.round(ms) : null,
    tone: latencyTone(ms, warnMs, alertMs),
  });
  const explicit = Array.isArray(config.devices) ? config.devices : [];
  if (explicit.length) {
    return explicit
      .map((d, idx) => {
        const id = d.entity_id || d.id || `dev-${idx}`;
        const ms = measured[id] ?? num(d.ms) ?? num(hass?.states?.[d.entity_id]?.state);
        const name = d.name || hass?.states?.[d.entity_id]?.attributes?.friendly_name || id;
        return toDevice(id, name, d.protocol || "Zigbee", ms);
      })
      .sort((a, b) => (b.ms ?? -1) - (a.ms ?? -1));
  }

  const states = hass?.states || {};
  const ids = Array.isArray(config.entities)
    ? config.entities
    : Object.keys(states).filter((id) => {
        const reg = hass?.entities?.[id];
        if (reg?.hidden_by || reg?.entity_category === "config" || reg?.entity_category === "diagnostic") return false;
        const text = `${id} ${states[id]?.attributes?.friendly_name || ""}`.toLowerCase();
        return /(latency|ping|response_time|rtt)/.test(text);
      });

  return ids
    .map((id) => {
      const st = states[id];
      return toDevice(id, st?.attributes?.friendly_name || id, st?.attributes?.protocol || "Network", measured[id] ?? num(st?.state));
    })
    .sort((a, b) => (b.ms ?? -1) - (a.ms ?? -1));
}

export function groupProtocols(devices = []) {
  const map = new Map();
  for (const d of devices) {
    if (d.ms == null) continue;
    const list = map.get(d.protocol) || [];
    list.push(d.ms);
    map.set(d.protocol, list);
  }
  return [...map.entries()].map(([protocol, arr]) => ({
    protocol,
    count: arr.length,
    avg: Math.round(arr.reduce((a, b) => a + b, 0) / arr.length),
    max: Math.max(...arr),
    tone: latencyTone(Math.round(arr.reduce((a, b) => a + b, 0) / arr.length)),
  }));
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
    entities: config.entities,
    devices: config.devices,
  };
}
