import { test } from "node:test";
import assert from "node:assert/strict";
import { ROUTE_PROFILE } from "../expedition/profile.js";
import { LANDMARKS } from "./landmarks.js";

test("landmarks lie on the route, in climbing order", () => {
  const stops = ROUTE_PROFILE.landmarks;
  assert.equal(stops.length, LANDMARKS.length);
  stops.forEach((stop) => assert.ok(stop.offset < 0.4, `${stop.id} is ${stop.offset.toFixed(2)} km off the route`));
  stops.slice(1).forEach((stop, i) => assert.ok(stop.index >= stops[i].index, stop.id));
});

test("landmarks cite their article and have unique ids", () => {
  assert.equal(new Set(LANDMARKS.map((l) => l.id)).size, LANDMARKS.length);
  for (const landmark of LANDMARKS) {
    assert.match(landmark.source, /^https:\/\/en\.wikipedia\.org\/wiki\//, landmark.id);
    assert.ok(landmark.fact.length > 40, landmark.id);
  }
});
