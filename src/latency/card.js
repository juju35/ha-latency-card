import { CardBase, esc } from "./base.js";
import { LT_ICONS, latencyScene, svgPath, zoomButton } from "./scene.js";
import { LT_CSS } from "./styles.js";
import { discoverDevices, findLatency, groupProtocols, latencyTone, normalizeConfig, percentile } from "./model.js";

const REPLAY = 10_000;

export class LatencyCard extends CardBase {
  static prefix = "lt";
  static css = LT_CSS;

  static getStubConfig() {
    return {
      layout: "ranking",
      devices: [
        { name: "Living Room Light", protocol: "Zigbee", ms: 85 },
        { name: "Hallway Plug", protocol: "Matter", ms: 195 },
        { name: "Garage Door", protocol: "Wi-Fi", ms: 460 },
      ],
    };
  }

  static getConfigElement() {
    return document.createElement("latency-card-editor");
  }

  _normalize(config) {
    return normalizeConfig(config);
  }

  _ids() {
    const cfg = this._config;
    if (cfg.devices.length) return cfg.devices.map((d) => d.entity_id).filter(Boolean);
    return cfg.entities.length ? cfg.entities : this._discover(findLatency);
  }

  _watched() {
    return this._ids();
  }

  getCardSize() {
    return this.mini && !this.open ? 2 : 5;
  }

  _rankingBody(devices, maxMs) {
    if (!devices.length) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    const vals = devices.map((d) => d.ms).filter((v) => v != null);
    const p50 = percentile(vals, 0.5);
    const p95 = percentile(vals, 0.95);
    const kpis = `<div class="kpis">
      <div class="tile"><div class="kv"><span>${esc(this._t("median"))}</span><strong>${p50 != null ? `${p50} ms` : "—"}</strong></div></div>
      <div class="tile"><div class="kv"><span>p95</span><strong>${p95 != null ? `${p95} ms` : "—"}</strong></div></div>
    </div>`;
    const list = `<div class="list">${devices
      .map((d) => {
        const pct = d.ms != null ? Math.min(100, Math.round((d.ms / Math.max(100, maxMs)) * 100)) : 0;
        return `<div class="tile tone-${d.tone}">
          <div class="kv"><strong>${esc(d.name)}</strong><span class="sbadge">${d.ms != null ? `${d.ms} ms` : "—"}</span></div>
          <div class="kv" style="margin-top:2px"><span>${esc(d.protocol)}</span></div>
          <div class="bar"><span style="width:${pct}%"></span></div>
        </div>`;
      })
      .join("")}</div>`;
    return `${kpis}${list}`;
  }

  _timelineBody(devices) {
    if (!devices.length) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    return `<div class="list">${devices
      .map(
        (d) => `<div class="tile tone-${d.tone}">
          <div class="kv"><strong>${esc(d.name)}</strong><span class="sbadge">${d.ms != null ? `${d.ms} ms` : "—"}</span></div>
          <div class="kv" style="margin-top:2px"><span>${esc(this._t("cmd_to_state"))}</span><span>${esc(d.protocol)}</span></div>
        </div>`,
      )
      .join("")}</div>`;
  }

  _protocolsBody(devices) {
    const groups = groupProtocols(devices, this._config);
    if (!groups.length) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    return `<div class="grid">${groups
      .map(
        (g) => `<div class="tile tone-${g.tone}">
          <div class="kv"><strong>${esc(g.protocol || "—")}</strong><span class="sbadge">${g.avg} ms</span></div>
          <div class="kv" style="margin-top:3px"><span>${g.count} ${esc(this._t("devices_short"))}</span><span>max ${g.max} ms</span></div>
        </div>`,
      )
      .join("")}</div>`;
  }

  // Plays once what the class starts in the scene. The class goes at the end: left there, the animation would play again
  // on a change of theme, or when the view is opened again.
  _play(name) {
    const scene = this.shadowRoot.querySelector(".scene");
    if (!scene) return;
    scene.classList.add(name);
    const done = () => scene.classList.remove(name);
    Promise.all(scene.getAnimations({ subtree: true }).map((anim) => anim.finished)).then(done, done);
  }

  _render() {
    if (!this._config) return;
    const cfg = this._config;
    const hass = this._hass || { language: "en", states: {}, themes: { darkMode: false } };
    const dark = Boolean(hass.themes?.darkMode);
    const night = cfg.illustration_theme === "auto" ? dark : cfg.illustration_theme === "night";
    const devices = discoverDevices(hass, cfg, this._ids());
    const vals = devices.map((d) => d.ms).filter((v) => v != null);
    const maxMs = vals.length ? Math.max(...vals) : 500;
    const med = percentile(vals, 0.5);
    const tone = latencyTone(med, cfg.warn_ms, cfg.alert_ms);

    const title = cfg.title || this._t("card_title");
    const sub = med != null ? `${this._t("median")} ${med} ms · ${devices.length} ${this._t("devices_short")}` : this._t("empty");
    const pillTxt = med != null ? `${med} ms` : "—";

    const look = `banner${night ? " night" : ""}${cfg.illustration ? "" : " plain"} tone-${tone}`;
    const art = cfg.illustration ? `${latencyScene({ night, uid: this._uid, ms: med, level: tone })}<div class="scrim"></div>` : "";
    const head = `<div class="head">
        <div class="badge">${svgPath(LT_ICONS.timer)}</div>
        <div class="titles">
          <div class="trow"><span class="name">${esc(title)}</span><span class="pill"><span class="dot"></span>${esc(pillTxt)}</span></div>
          <div class="sub">${esc(sub)}</div>
        </div>
      </div>
      ${this.mini && cfg.zoom ? zoomButton(this.open, (k) => this._t(k)) : ""}`;

    let body = "";
    if (!this.mini || this.open) {
      const inner = cfg.layout === "timeline" ? this._timelineBody(devices) : cfg.layout === "protocols" ? this._protocolsBody(devices) : this._rankingBody(devices, maxMs);
      body = `<div class="body">${inner}</div>`;
    }

    this._fill(`${dark ? "dark" : ""} tone-${tone}`.trim(), { look, art, head, body });
    // A new median, seen: the signal travels once, at most every 10 s when the sensors never rest.
    const now = Date.now();
    if (med == null || med === this._median || !this._visible || now - (this._playedAt ?? 0) < REPLAY) return;
    this._median = med;
    this._playedAt = now;
    this._play("measuring");
  }
}
