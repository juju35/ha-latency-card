import assert from "node:assert/strict";
import { test } from "node:test";
import { mod } from "./source.mjs";

const { latencyTone, percentile, discoverDevices, groupProtocols, normalizeConfig } = mod;

test("computes latency tones and percentiles", () => {
  assert.equal(latencyTone(40, 150, 400), "ok");
  assert.equal(latencyTone(180, 150, 400), "amber");
  assert.equal(latencyTone(450, 150, 400), "alert");
  assert.equal(percentile([10, 40, 90, 200], 0.5), 40);
  assert.equal(percentile([10, 40, 90, 200], 0.95), 200);
});

test("discovers devices and groups protocols", () => {
  const hass = {
    states: {
      "sensor.hall_ping": { state: "42", attributes: { friendly_name: "Hall Zigbee", protocol: "Zigbee" } },
      "sensor.desk_rtt": { state: "210", attributes: { friendly_name: "Desk Matter", protocol: "Matter" } },
      "sensor.temp": { state: "21", attributes: { friendly_name: "Temp" } },
    },
  };
  const devs = discoverDevices(hass, {});
  assert.equal(devs.length, 2);
  assert.equal(devs[0].id, "sensor.desk_rtt");
  const protos = groupProtocols(devs);
  assert.equal(protos.length, 2);
  assert.equal(normalizeConfig({ layout: "bad" }).layout, "ranking");
});

test("a word that holds « ping » is not a delay, and seconds are converted", () => {
  const hass = {
    states: {
      "sensor.shopping_list": { state: "7", attributes: {} },
      "sensor.sleeping": { state: "8", attributes: { friendly_name: "Sleeping" } },
      "sensor.ping_sent": { state: "8", attributes: { unit_of_measurement: "packets" } },
      "sensor.router": { state: "0.02", attributes: { friendly_name: "Router ping", unit_of_measurement: "s" } },
    },
  };
  assert.deepEqual(discoverDevices(hass, {}).map((d) => [d.id, d.ms]), [["sensor.router", 20]]);
  assert.equal(groupProtocols([{ protocol: "Z", ms: 500 }], { warn_ms: 1000, alert_ms: 2000 })[0].tone, "ok");
});

test("editing the configuration invalidates discovery immediately", () => {
  const card = Object.create(mod.LatencyCard.prototype);
  card._render = () => {};
  const hass = { entities: {}, states: {} };
  card.setConfig({});
  card.hass = hass;
  const before = card._watched();
  card.setConfig({ title: "Updated" });
  card.hass = hass;
  assert.deepEqual(card._watched(), before);
  assert.ok(card._foundAt > 0);
});

test("explicit sensors with incompatible units are not millisecond readings", () => {
  const hass = { states: { "sensor.a": { state: "25", attributes: { unit_of_measurement: "%" } } } };
  assert.equal(discoverDevices(hass, { devices: [{ entity_id: "sensor.a" }] })[0].ms, null);
});
