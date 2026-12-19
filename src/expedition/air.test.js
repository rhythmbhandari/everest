import { test } from "node:test";
import assert from "node:assert/strict";
import { CHECKPOINTS } from "./route.js";
import { airAt, altitudeZone, barometricPressure } from "./air.js";

test("pressure matches sea level and the measured summit value", () => {
  assert.ok(Math.abs(barometricPressure(0) - 760) < 1);
  // 253 Torr was measured on the summit in 1981 (West et al., J Appl Physiol 1983).
  assert.ok(Math.abs(barometricPressure(8849) - 253) < 2);
  // Roughly a third of sea-level oxygen on the summit.
  assert.ok(Math.abs(airAt(8849).oxygen - 1 / 3) < 0.01);
});

test("air thins steadily along the route", () => {
  const oxygen = CHECKPOINTS.map((c) => airAt(c.elevation).oxygen);
  oxygen.slice(1).forEach((value, i) => assert.ok(value < oxygen[i]));
  const summit = airAt(8849);
  assert.ok(Math.abs(summit.kpa - summit.torr * 0.133322) < 1e-9);
  assert.ok(summit.inspiredO2 > 40 && summit.inspiredO2 < 45);
});

test("altitude bands", () => {
  assert.equal(altitudeZone(1000), null);
  assert.equal(altitudeZone(1500).id, "high");
  assert.equal(altitudeZone(5364).id, "very-high");
  assert.equal(altitudeZone(6065).id, "extreme");
  assert.equal(altitudeZone(7906).id, "extreme");
  assert.equal(altitudeZone(8849).id, "death");
});
