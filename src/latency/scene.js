// The illustrated header (90 px, by day and by night) and the icons.
import { disc, line, oval, parquet, place, rect, round, sceneSvg, shadow, shape, text, times } from "./scene-kit.js";

export const LT_ICONS = {
  timer: "M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M11,14H13V8H11M15,1H9V3H15V1Z",
  expand: "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",
  collapse: "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z",
};

export const svgPath = (d, cls = "icon") =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export function zoomButton(open, t) {
  const label = t(open ? "zoom_out" : "zoom_in");
  return `<button class="zoom" type="button" title="${label}" aria-label="${label}" aria-expanded="${open}">${svgPath(open ? LT_ICONS.collapse : LT_ICONS.expand)}</button>`;
}

// From the switch to the lamp, against the clock. `ms`: the median delay, on the stopwatch, whose dial goes up to one,
// four or sixty seconds; `level`: its colour. Without a measure, the hand stays at zero and the lamp is off.
const drawLatency = ({ night, ms, level }) => {
  const turned = (x, base, pts, c, hi, sh, extra = "") => {
  const side = (s) => pts.map(([r, h]) => [x + s * r, base - h]);
  const smooth = (q) => q.slice(1).map((p, i) => { const a = q[i], m = [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2]; return i ? `Q${round(a[0])} ${round(a[1])} ${round(m[0])} ${round(m[1])}` : `L${round(m[0])} ${round(m[1])}`; }).join("") +
    `L${round(q.at(-1)[0])} ${round(q.at(-1)[1])}`;
  const l = side(-1), r = side(1).reverse();
  const inner = (k0, k1) => { const a = pts.map(([q, h]) => [x + q * k0, base - h]), b = pts.map(([q, h]) => [x +
    q * k1, base - h]).reverse(); return `M${round(a[0][0])} ${round(a[0][1])}${smooth(a)}L${round(b[0][0])} ${round(b[0][1])}${smooth(b)}Z`; };
  return shape(`M${round(l[0][0])} ${round(l[0][1])}${smooth(l)}L${round(r[0][0])} ${round(r[0][1])}${smooth(r)}Z`, c, extra) +
    shape(inner(0.42, 1), sh) + shape(inner(-0.72, -0.44), hi);
};
  const full = ms > 4000 ? 60000 : ms > 1000 ? 4000 : 1000;
  const marks = [0, 1, 2, 3].map((i) => (full === 1000 ? i * 250 : `${(i * full) / 4000}${i ? " s" : ""}`));
  const colour = { ok: "#2f9e59", amber: "#e0862a", alert: "#d23b2e" }[level] ?? "#e0862a";
  const a = Math.min(0.999, (ms ?? 0) / full) * 6.2832;
  const at = (r) => `${round(388 + Math.sin(a) * r)} ${round(46 - Math.cos(a) * r)}`;
  const hand = (ms ? `<g class="sector">${shape(`M388 46V21A25 25 0 ${a > 3.1416 ? 1 : 0} 1 ${at(25)}Z`, colour, 'opacity=".34"')}</g>` : "") +
    `<g class="${ms ? "hand" : ""}" style="--back:${round((-a * 180) / Math.PI)}deg">${line(`M${at(-6)}L${at(25)}`, "#c8342c", 1.8)}</g>` + disc(388, 46, 2.6, "#c8342c") + disc(388, 46, 1, "#ffffff");
  const shade = (on) => shape("M441 57L447 33H469L475 57Z", on ? "#ffd98a" : "#f2e6cd") + shape("M469 33L475 57H467L463.6 33Z", on ? "#f2b95a" : "#d8c7a4") +
    shape("M444.6 57L450 33H454L450.6 57Z", on ? "#fff3cf" : "#ffffff") + rect(440.6, 56, 35, 1.6, "#c9952f") +
    rect(446.6, 32, 23, 1.6, "#c9952f");
  const waves = [7, 12, 17].map((r, i) => line(`M${round(329 + r * 0.74)} ${round(36 - r * 0.68)}A${r} ${r} 0 0 1 ${round(329 + r * 0.74)} ${round(36 + r * 0.68)}`, "#2f8fd0", 2, `opacity="${1 - i * 0.24}" class="wave w${i}"`)).join("") +
    disc(328, 36, 2, "#2f8fd0");
  const on = ms != null;
  const light = shape("M446 32H470L484 0H432Z", "#ffd98a", `opacity="${night ? 0.2 : 0.16}"`) + shape("M441 57H475L484 61H432Z", "#ffd98a", 'opacity=".4"') +
    (night ? shape("M428 61H494L504 82H418Z", "#ffd98a", 'opacity=".12"') : "");
  return {
    sky: ["#dde6ee", "#eaf0f5"],
    back: rect(0, 0, 520, 82, "#dfe8ef") + times(14, (i) => line(`M${i * 40} 0V70`, "#cfdbe4", 0.7)) + rect(0, 70, 520, 12, "#f5f8fa") +
      rect(0, 70, 520, 1, "#c2d0da"),
    front: `<g class="wide">${place(23, 0, rect(262, 21, 38, 40, "#1b2430", 4, 'opacity=".16"') + rect(260, 18, 38, 40, "#ffffff", 4) + rect(260, 18, 38, 40, "none", 4, 'stroke="#c2ccd4" stroke-width=".8"') + rect(263, 21, 32, 34, "#eef2f5", 2.6) + rect(265, 23, 28, 14.4, "#ffffff", 2) + rect(265, 39, 28, 14, "#d5dee5", 2) + line("M265 38.2H293", "#aab7c1", 0.8) +
    `<g class="${on ? "finger" : ""}">${shape("M288 74Q280 68 281 60L279 45Q279 41.4 282 41.4T285.6 45L287 54Q290 51.6 293 53.4Q296 51.6 298.6 54.2Q302 53.4 304 57Q307 64 304 74L306 82H286Z", "#e8b48c") +
      shape("M299 54.4Q302 53.4 304 57Q307 64 304 74L306 82H299Q302 66 299 54.4Z", "#c98f68") + line("M293 54v6M298.6 55v5", "#b97d57", 0.7) +
      shape("M284 76H307L309 82H282Z", "#2f6f8f") + shape("M279.6 46Q279.6 43 282 43T284.4 46Z", "#f8dcc6")}</g>`)}</g>` +
    `<g class="near">${place(388, 82, shadow(0, 0, 26, 0.3) + rect(-3.4, -73, 6.8, 6, "#8f9aa3", 1) + rect(-7, -78, 14, 5, "#c9952f", 2) + rect(-7, -78, 14, 1.5, "#f4dc97", 1) + place(19, -58, rect(-2.4, -4, 5, 6, "#8f9aa3", 1), 1, 45) + disc(0, -36, 33, "#5a6771") + disc(-0.8, -37, 32, "#aab7c1") + disc(0, -36, 29.4, "#39424b") + disc(0, -36, 27.6, "#fdfdfa") + line(times(60, (i) => { const a = i * 0.10472, r = i % 5 ? 24.6 : 22.6; return `M${round(Math.sin(a) * r)} ${round(-36 - Math.cos(a) * r)}L${round(Math.sin(a) * 26.2)} ${round(-36 - Math.cos(a) * 26.2)}`; }), "#39424b", 0.6) + marks.map((v, i) => text(round(Math.sin(i * 1.5708) * 17.4), round(-36 - Math.cos(i * 1.5708) * 17.4 + 1.8), 5, "#39424b", v)).join("") + rect(-14, -4, 28, 4, "#39424b", 1.4)) +
    place(462, 82, shadow(0, 0, 32) + rect(-34, -24, 66, 3.4, "#b98a58", 0.8) + rect(-34, -24, 66, 1, "#e6c79a") +
      rect(-30, -20.6, 3.4, 20.6, "#98623a") + rect(25, -20.6, 3.4, 20.6, "#98623a") + rect(-27, -20.6, 52, 9, "#c89b66") +
      disc(-1, -16, 1.3, "#57301a") + oval(-4, -24.6, 11, 1.8, "#39424b") + turned(-4, -25, [[9, 0], [5, 2], [3, 6], [7, 12], [5, 17], [2, 20]], "#4f86a3", "#a9d4e4", "#386780") +
      rect(-5, -50, 2, 6, "#8f9aa3") + place(-462, -82, shade(false)) + times(3, (i) => rect(12, -28 - i * 4, 18 - i * 2, 3.8, ["#a33e4c", "#3a7a8c", "#e0a72e"][i], 0.6)))}</g>`,
    ground: parquet("#b9a082", "#ab9274", "#7f6a50"),
    glow: `<g class="near">${(on ? `<g class="lamp">${light + shade(true)}</g>` : "") + (night ? disc(388, 46, 27.6, "#fdfdfa", 'opacity=".22"') : "") + hand}</g>` +
      (on ? `<g class="wide">${waves}</g>` : "") + `<g class="wide">${disc(313, 27, 1.2, "#3ba55d")}</g>`,
    indoors: true,
  };
};

export const latencyScene = (state) => sceneSvg(drawLatency, state);
