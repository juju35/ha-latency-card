export const LT_CSS = `
:host {
  display: block;
  --accent: #2563eb;
  --ink: var(--primary-text-color, #1c222b);
  --muted: var(--secondary-text-color, #5a6577);
  --ok: var(--success-color, #1b8a4b);
  --amber: #c26d05;
  --red: #c9332b;
  --idle: #6b7280;
  font: 14px system-ui, -apple-system, sans-serif;
  color: var(--ink);
}
ha-card { display: block; overflow: hidden; position: relative; container: ltcard / inline-size; }
:host::before { content: ""; display: grid; grid-template-columns: minmax(0, 400px); height: 0; }
.dark { --accent: #60a5fa; --ok: #3fbf74; --amber: #f59e0b; --red: #f26b63; --idle: #8b949e; }
.tone-ok { --c: var(--ok); }
.tone-amber { --c: var(--amber); }
.tone-alert { --c: var(--red); }
.tone-idle { --c: var(--idle); }
.icon { width: 18px; height: 18px; fill: currentColor; flex: none; }

.banner { position: relative; height: 90px; overflow: hidden; display: flex; align-items: center; padding: 0 12px; gap: 10px; }
.banner .scene { position: absolute; inset: 0 0 auto auto; width: max(100%, 520px); height: 90px; display: block; pointer-events: none; }
/* On a narrow card, what stands at the left of the scene would pass under the title; then what matters moves to the right. */
@container ltcard (max-width: 480px) {
  .scene .wide { display: none; }
}
@container ltcard (max-width: 420px) {
  .scene .near { transform: translateX(24px); }
}
/* It stops above the ground bar, which keeps one plain colour. */
.banner .scrim {
  position: absolute; inset: 0 0 8px; pointer-events: none;
  background: linear-gradient(90deg, rgba(255,255,255,.95) 0%, rgba(255,255,255,.8) 38%, rgba(255,255,255,0) 62%);
}
.banner.night .scrim {
  background: linear-gradient(90deg, rgba(28,33,40,.95) 0%, rgba(28,33,40,.8) 38%, rgba(28,33,40,0) 62%);
}
.banner.plain { height: auto; padding: 12px; }
.banner.plain .scrim { display: none; }
.head { position: relative; z-index: 1; display: flex; align-items: center; gap: 10px; min-width: 0; max-width: 62%; padding-bottom: 6px; }
.banner.plain .head { max-width: 100%; padding-bottom: 0; flex: 1; }
.badge {
  width: 40px; height: 40px; border-radius: 50%; flex: none; display: grid; place-items: center;
  color: var(--c, var(--accent)); background: color-mix(in srgb, var(--c, var(--accent)) 16%, transparent);
}
.badge .icon { width: 22px; height: 22px; }
.titles { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.trow { display: flex; align-items: center; gap: 7px; min-width: 0; }
.name { font-size: 16px; font-weight: 700; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.sub { font-size: 12px; line-height: 1.3; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pill {
  display: inline-flex; align-items: center; gap: 5px; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 600;
  line-height: 16px; white-space: nowrap; flex: none;
  background: color-mix(in srgb, var(--c, var(--accent)) 18%, rgba(255,255,255,.78));
  color: color-mix(in srgb, var(--c, var(--accent)) 72%, #0d2a45);
}
.night .pill {
  background: color-mix(in srgb, var(--c, var(--accent)) 28%, rgba(8,18,38,.55));
  color: color-mix(in srgb, var(--c, var(--accent)) 45%, #ffffff);
}
.dot { width: 6px; height: 6px; border-radius: 50%; background: var(--c, var(--accent)); flex: none; }

.zoom {
  all: unset; position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; border-radius: 50%;
  display: grid; place-items: center; cursor: pointer; color: #33506b; background: rgba(255,255,255,.55);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px);
}
.night .zoom { color: #ffffff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
.zoom:hover { background: rgba(255,255,255,.75); }
.night .zoom:hover { background: rgba(255,255,255,.22); }
.zoom .icon { width: 16px; height: 16px; }
.zoom:focus-visible, button:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }

.body { padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 10px; }
.kpis { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.list { display: flex; flex-direction: column; gap: 7px; }
.tile {
  background: color-mix(in srgb, var(--ink) 4%, transparent);
  border: 1px solid color-mix(in srgb, var(--ink) 9%, transparent);
  border-radius: 10px; padding: 9px 10px; min-width: 0;
}
.kv { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12px; color: var(--muted); }
.kv strong { color: var(--ink); font-size: 13px; }
.sbadge {
  font-size: 11px; font-weight: 600; padding: 2px 7px; border-radius: 999px; white-space: nowrap; flex: none;
  color: var(--c, var(--accent)); background: color-mix(in srgb, var(--c, var(--accent)) 14%, transparent);
  font-variant-numeric: tabular-nums;
}
.bar { height: 5px; border-radius: 999px; background: color-mix(in srgb, var(--ink) 10%, transparent); margin-top: 6px; overflow: hidden; }
.bar > span { display: block; height: 100%; border-radius: 999px; background: var(--c, var(--accent)); }
button {
  color: inherit; background: transparent; border: 1px solid color-mix(in srgb, var(--ink) 18%, transparent);
  border-radius: 10px; padding: 5px 10px; font: inherit; font-size: 12px; font-weight: 500; cursor: pointer;
}
button:hover { background: color-mix(in srgb, var(--accent) 8%, transparent); }
.empty { padding: 14px; text-align: center; color: var(--muted); font-size: 13px; }

@container ltcard (max-width: 340px) {
  .head { max-width: 100%; }
  .banner .scene { display: none; }
  .grid { grid-template-columns: 1fr; }
}

/* What moves in the header. « animations: false » stops it too (card-picker.js). */
@media (prefers-reduced-motion: no-preference) {
  @keyframes press { 0%, 40%, 100% { transform: none; } 15%, 25% { transform: translateY(-2.4px); } }
  @keyframes wave { from { opacity: 0; } }
  @keyframes lamp-on { 0%, 75% { opacity: 0; } }
  @keyframes measure { 0%, 20% { transform: rotate(var(--back)); } }
  @keyframes shown { from { opacity: 0; } }
  .measuring .finger { animation: press 1.6s ease-in-out; }
  .measuring .wave { animation: wave .3s ease-in .3s backwards; }
  .measuring .w1 { animation-delay: .55s; }
  .measuring .w2 { animation-delay: .8s; }
  .measuring .lamp { animation: lamp-on 1.6s linear; }
  .measuring .hand { transform-origin: 388px 46px; animation: measure 1.6s linear; }
  .measuring .sector { animation: shown .4s ease-in 1.6s backwards; }
}
`;
