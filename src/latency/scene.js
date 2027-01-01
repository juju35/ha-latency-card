// Illustrated 90 px headers (ranking, timeline, protocols) with textured ground bars and zoom button.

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

export function latencyScene({ layout, night, uid }) {
  const id = (n) => `${uid}${n}`;
  const wall = night ? "#141d29" : "#eef4fb";
  const floor = night ? "#222f40" : "#b8cbe0";

  if (layout === "timeline") {
    return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <rect width="520" height="82" fill="${wall}"/>
      <g transform="translate(330,22)">
        <line x1="0" y1="26" x2="150" y2="26" stroke="#2563eb" stroke-width="2" stroke-dasharray="4 3"/>
        <circle cx="16" cy="26" r="6" fill="#1b8a4b"/><circle cx="76" cy="26" r="6" fill="#2563eb"/><circle cx="136" cy="26" r="6" fill="#f59e0b"/>
      </g>
      <rect y="82" width="520" height="8" fill="${floor}"/>
      <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.18)"/>
    </svg>`;
  }

  if (layout === "protocols") {
    return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <rect width="520" height="82" fill="${wall}"/>
      <g transform="translate(350,20)">
        <rect x="0" y="10" width="36" height="44" rx="4" fill="#2563eb"/>
        <rect x="46" y="18" width="36" height="36" rx="4" fill="#0d9488"/>
        <rect x="92" y="26" width="36" height="28" rx="4" fill="#f59e0b"/>
      </g>
      <rect y="82" width="520" height="8" fill="${floor}"/>
      <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.18)"/>
    </svg>`;
  }

  return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <defs>
      <pattern id="${id("gr")}" width="24" height="8" patternUnits="userSpaceOnUse">
        <rect width="24" height="8" fill="${floor}"/>
        <line x1="0" y1="4" x2="24" y2="4" stroke="rgba(0,0,0,0.12)" stroke-width=".6"/>
      </pattern>
    </defs>
    <rect width="520" height="82" fill="${wall}"/>
    <g transform="translate(345,16)">
      <rect x="0" y="24" width="32" height="38" rx="4" fill="#334155"/>
      <circle cx="16" cy="36" r="3" fill="#22c55e"/>
      <path d="M36 42 L106 42" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3"/>
      <rect x="110" y="18" width="34" height="44" rx="4" fill="#475569"/>
      <circle cx="127" cy="32" r="7" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
    </g>
    <rect y="82" width="520" height="8" fill="url(#${id("gr")})"/>
    <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.18)"/>
  </svg>`;
}
