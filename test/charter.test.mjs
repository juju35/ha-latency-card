import assert from "node:assert/strict";
import { test } from "node:test";
import * as csstree from "css-tree";
import { mod } from "./source.mjs";

const { LT_CSS, latencyScene } = mod;

test("all CSS rules parse cleanly with css-tree", () => {
  const errors = [];
  csstree.parse(LT_CSS, { onParseError: (err) => errors.push(err.message) });
  assert.deepEqual(errors, []);
});

test("charter: no filled buttons, 10 px tiles, 90 px banner, 40 px badge", () => {
  const ast = csstree.parse(LT_CSS);
  let buttonTransparent = false;
  let hoverTintOk = false;
  let tileRadiusOk = false;
  let bannerHeightOk = false;
  let badgeSizeOk = false;

  csstree.walk(ast, {
    visit: "Rule",
    enter(node) {
      const sel = csstree.generate(node.prelude);
      const block = csstree.generate(node.block);
      if (sel === "button" && block.includes("background:transparent")) buttonTransparent = true;
      if (sel === "button:hover" && block.includes("8%")) hoverTintOk = true;
      if (sel === ".tile" && block.includes("border-radius:10px")) tileRadiusOk = true;
      if (sel === ".banner" && block.includes("height:90px")) bannerHeightOk = true;
      if (sel === ".badge" && block.includes("width:40px") && block.includes("height:40px")) badgeSizeOk = true;
    },
  });

  assert.ok(buttonTransparent && hoverTintOk && tileRadiusOk && bannerHeightOk && badgeSizeOk);
});

test("the scene is drawn by day and by night, without round halos, and with ids of its own", () => {
  for (const night of [false, true]) {
    const state = { night, ms: 192, level: "amber" };
    const svg = latencyScene({ ...state, uid: "t1" });
    assert.ok(svg.includes('viewBox="0 0 520 90"') && svg.includes('id="t1sky"'));
    assert.ok(!svg.includes("radialGradient"));
    assert.ok(!/undefined|NaN|@/.test(svg));
    assert.ok(!latencyScene({ ...state, uid: "t2" }).includes('"t1'));
  }
});

test("the scene follows what the card knows", () => {
  const scene = (ms, level = "ok") => latencyScene({ night: false, uid: "t1", ms, level });
  assert.ok(scene(192).includes(">250</text>") && scene(1800).includes(">2 s</text>") && scene(9000).includes(">30 s</text>"));
  assert.ok(scene(192).length > scene(null).length, "without a measure, the lamp is off");
  assert.ok(!/NaN|undefined/.test(scene(0) + scene(1000) + scene(4000) + scene(60000) + scene(90000)));
});

test("the ground bar keeps one plain colour: the veil behind the title stops above it", () => {
  const veil = mod.LT_CSS.match(/\.banner \.scrim \{([^}]*)\}/)[1];
  assert.match(veil, /inset: 0 0 8px;/);
});

test("the signal only travels when there is a measure", () => {
  const scene = (state) => latencyScene({ night: false, uid: "t1", ...state });
  assert.match(scene({ ms: 250, level: "ok" }), /class="hand" style="--back:-90deg"/);
  assert.ok(!/class="(hand|lamp|wave|finger)/.test(scene({ ms: null, level: "idle" })));
});
