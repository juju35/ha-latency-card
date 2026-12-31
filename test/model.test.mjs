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
