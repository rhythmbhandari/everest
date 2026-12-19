import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { createHeightField } from "../terrain/heightField.js";
import { decodeGrayPng } from "../terrain/png.js";
import { CHECKPOINTS, ROUTE_ELEVATIONS, ROUTE_LINE } from "./route.js";
import { ROUTE_PROFILE } from "./profile.js";

const url = new URL("../../public/heightmap.png", import.meta.url);
const field = createHeightField(await decodeGrayPng(new Uint8Array(readFileSync(url)), (data) => inflateSync(data)));

test("profile elevations come from the DEM", () => {
  assert.equal(ROUTE_ELEVATIONS.length, ROUTE_LINE.length);
  ROUTE_LINE.forEach(([lat, lon], i) => {
    assert.ok(Math.abs(field.elevationAtGeo(lat, lon) - ROUTE_ELEVATIONS[i]) <= 1, `point ${i}`);
  });
});

test("distance grows along a route of plausible length", () => {
  const { points, length } = ROUTE_PROFILE;
  points.slice(1).forEach((p, i) => assert.ok(p.distance > points[i].distance));
  assert.ok(length > 10 && length < 14, `${length} km`);
});

test("checkpoints sit on the route in order", () => {
  const stops = ROUTE_PROFILE.checkpoints;
  assert.equal(stops.length, CHECKPOINTS.length);
  stops.slice(1).forEach((s, i) => assert.ok(s.index > stops[i].index, s.id));
  stops.forEach((s, i) => {
    assert.ok(s.offset < 0.15, `${s.id} is ${s.offset} km off the route`);
    assert.ok(Math.abs(s.elevation - CHECKPOINTS[i].elevation) < 200, s.id);
  });
});
