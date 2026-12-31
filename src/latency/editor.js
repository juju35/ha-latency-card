import { ltWords } from "./card.js";

export class LatencyCardEditor extends HTMLElement {
  set hass(h) {
    this._hass = h;
    if (this.form) this.form.hass = h;
    if (this._lastLang !== h?.language) this.render();
  }

  setConfig(c) {
    this._config = c;
    this.render();
  }

  render() {
    if (!this._hass || !this._config) return;
    this._lastLang = this._hass.language;
    const t = ltWords(this._hass);
    if (!this.form) {
      this.form = document.createElement("ha-form");
      this.append(this.form);
      this.form.addEventListener("value-changed", (e) =>
        this.dispatchEvent(
          new CustomEvent("config-changed", {
            detail: { config: { ...this._config, ...e.detail.value } },
            bubbles: true,
            composed: true,
          }),
        ),
      );
    }
    this.form.hass = this._hass;
    this.form.data = {
      layout: "ranking",
      illustration: true,
      illustration_theme: "auto",
      warn_ms: 150,
      alert_ms: 400,
      ...(this.mini ? { zoom: true } : {}),
      ...this._config,
    };
    this.form.computeLabel = (field) => t[`ed_${field.name}`] || t[field.name] || field.name;
    const select = (name, values, prefix = "") => ({
      name,
      selector: { select: { options: values.map((value) => ({ value, label: t[prefix + value] || value })) } },
    });
    this.form.schema = [
      { name: "title", selector: { text: {} } },
      select("layout", ["ranking", "timeline", "protocols"], "layout_"),
      { name: "illustration", selector: { boolean: {} } },
      select("illustration_theme", ["auto", "day", "night"], "theme_"),
      { name: "warn_ms", selector: { number: { min: 50, max: 500, step: 10 } } },
      { name: "alert_ms", selector: { number: { min: 150, max: 2000, step: 50 } } },
      ...(this.mini ? [{ name: "zoom", selector: { boolean: {} } }] : []),
    ];
  }
}
