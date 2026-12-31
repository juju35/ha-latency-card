import { LT_ICONS, latencyScene, svgPath, zoomButton } from "./scene.js";
import { LT_CSS } from "./styles.js";
import { discoverDevices, groupProtocols, latencyTone, normalizeConfig, percentile } from "./model.js";
import { STRINGS } from "./i18n/strings.js";

export const ltWords = (h) => STRINGS[h?.language] || STRINGS[h?.language?.split("-")[0]] || STRINGS.en;

const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

let uidSeq = 0;

export class LatencyCard extends HTMLElement {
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

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._uid = `lt${++uidSeq}`;
    this._content = null;
    this._measured = {};
    this.open = false;
  }

  setConfig(config) {
    this._config = normalizeConfig(config);
    this._content = null;
    this._hassSig = null;
    this._latIds = null;
    if (this._config.zoom === false) this.open = false;
    this._render();
  }

  _latencySources(h) {
    const cfg = this._config;
    if (Array.isArray(cfg.devices) && cfg.devices.length) return cfg.devices.map((d) => d?.entity_id).filter(Boolean);
    if (Array.isArray(cfg.entities) && cfg.entities.length) return cfg.entities;
    const now = Date.now();
    if (!this._latIds || this._latReg !== h?.entities || now - this._latAt >= 5000) {
      this._latReg = h?.entities;
      this._latAt = now;
      this._latIds = Object.keys(h?.states || {}).filter((id) => /(latency|ping|response_time|rtt)/i.test(id));
    }
    return this._latIds;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const ids = this._latencySources(hass);
    const sig = [hass?.language, Boolean(hass?.themes?.darkMode), ...ids.map((id) => hass?.states?.[id])];
    if (this._hassSig && sig.length === this._hassSig.length && sig.every((v, i) => v === this._hassSig[i])) return;
    this._hassSig = sig;
    this._render();
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return this.mini && !this.open ? 2 : 5;
  }

  connectedCallback() {
    this._render();
  }

  disconnectedCallback() {
  }

  _fill(className, html) {
    const content = `${className}\n${html}`;
    if (content === this._content) return false;
    this._content = content;
    let card = this.shadowRoot.querySelector("ha-card");
    if (!card) {
      this.shadowRoot.innerHTML = `<style>${LT_CSS}</style><ha-card class="${className}">${html}</ha-card>`;
      card = this.shadowRoot.querySelector("ha-card");
      card.addEventListener("click", (ev) => {
        const zoom = ev.target.closest(".zoom");
        if (zoom) {
          ev.stopPropagation();
          this.open = !this.open;
          this._render();
          if (ev.detail === 0) this.shadowRoot.querySelector(".zoom")?.focus({ preventScroll: true });
        }
      });
      return true;
    }
    card.className = className;
    card.innerHTML = html;
    return true;
  }

  _t(key) {
    return ltWords(this._hass)[key] ?? STRINGS.en[key] ?? key;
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
    const groups = groupProtocols(devices);
    if (!groups.length) return `<div class="empty">${esc(this._t("empty"))}</div>`;
    return `<div class="grid">${groups
      .map(
        (g) => `<div class="tile tone-${g.tone}">
          <div class="kv"><strong>${esc(g.protocol)}</strong><span class="sbadge">${g.avg} ms</span></div>
          <div class="kv" style="margin-top:3px"><span>${g.count} ${esc(this._t("devices_short"))}</span><span>max ${g.max} ms</span></div>
        </div>`,
      )
      .join("")}</div>`;
  }

  _render() {
    if (!this._config) return;
    const cfg = this._config;
    const hass = this._hass || { language: "en", states: {}, themes: { darkMode: false } };
    const dark = Boolean(hass.themes?.darkMode);
    const night = cfg.illustration_theme === "auto" ? dark : cfg.illustration_theme === "night";
    const devices = discoverDevices(hass, cfg, this._measured);
    const vals = devices.map((d) => d.ms).filter((v) => v != null);
    const maxMs = vals.length ? Math.max(...vals) : 500;
    const med = percentile(vals, 0.5);
    const tone = latencyTone(med, cfg.warn_ms, cfg.alert_ms);

    const title = cfg.title || this._t("card_title");
    const sub = med != null ? `${this._t("median")} ${med} ms · ${devices.length} ${this._t("devices_short")}` : this._t("empty");
    const pillTxt = med != null ? `${med} ms` : "—";

    const header = `<header class="banner${night ? " night" : ""}${cfg.illustration ? "" : " plain"} tone-${tone}">
      ${cfg.illustration ? `${latencyScene({ layout: cfg.layout, night, uid: this._uid })}<div class="scrim"></div>` : ""}
      <div class="head">
        <div class="badge">${svgPath(LT_ICONS.timer)}</div>
        <div class="titles">
          <div class="trow"><span class="name">${esc(title)}</span><span class="pill"><span class="dot"></span>${esc(pillTxt)}</span></div>
          <div class="sub">${esc(sub)}</div>
        </div>
      </div>
      ${this.mini && cfg.zoom ? zoomButton(this.open, (k) => this._t(k)) : ""}
    </header>`;

    let body = "";
    if (!this.mini || this.open) {
      const inner = cfg.layout === "timeline" ? this._timelineBody(devices) : cfg.layout === "protocols" ? this._protocolsBody(devices) : this._rankingBody(devices, maxMs);
      body = `<div class="body">${inner}</div>`;
    }

    this._fill(`${dark ? "dark" : ""} tone-${tone}`.trim(), `${header}${body}`);
  }
}
