import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { CHECKPOINTS } from "../expedition/route.js";
import { TERRAIN_DEPTH, TERRAIN_WIDTH } from "../terrain/constants.js";
import { createHeightField, geoToWorldXZ } from "../terrain/heightField.js";
import { decodeGrayPng } from "../terrain/png.js";
import { PEAKS } from "./peaks.js";

const url = new URL("../../public/heightmap.png", import.meta.url);
const field = createHeightField(await decodeGrayPng(new Uint8Array(readFileSync(url)), (data) => inflateSync(data)));
const cellKm = TERRAIN_WIDTH / field.width;

// Highest DEM cell within `radiusKm` of a coordinate, and its distance.
function nearestSummit(lat, lon, radiusKm) {
  const { x, z } = geoToWorldXZ(lat, lon);
  const ci = Math.floor(((x + TERRAIN_WIDTH / 2) / TERRAIN_WIDTH) * field.width);
  const cj = Math.floor(((z + TERRAIN_DEPTH / 2) / TERRAIN_DEPTH) * field.height);
  const r = Math.ceil(radiusKm / cellKm);
  let best = { elevation: -Infinity, distanceKm: 0 };
  for (let j = cj - r; j <= cj + r; j++) {
    for (let i = ci - r; i <= ci + r; i++) {
      const elevation = field.elevations[j * field.width + i];
      if (elevation > best.elevation) best = { elevation, distanceKm: Math.hypot(i - ci, j - cj) * cellKm };
    }
  }
  return best;
}

test("every peak lies inside the DEM", () => {
  for (const peak of PEAKS) {
    const { x, z } = geoToWorldXZ(peak.lat, peak.lon);
    assert.ok(Math.abs(x) < TERRAIN_WIDTH / 2 && Math.abs(z) < TERRAIN_DEPTH / 2, peak.name);
  }
});

test("each published summit is within 400 m of a DEM summit of similar height", () => {
  for (const peak of PEAKS) {
    const summit = nearestSummit(peak.lat, peak.lon, 1.5);
    assert.ok(summit.distanceKm < 0.4, `${peak.name}: DEM summit ${(summit.distanceKm * 1000).toFixed(0)} m away`);
    // ~39 m cells shave sharp summits, so the DEM reads low by up to a few hundred metres.
    const shortfall = peak.elevation - summit.elevation;
    assert.ok(shortfall > -50 && shortfall < 300, `${peak.name}: DEM ${summit.elevation.toFixed(0)} m, published ${peak.elevation} m`);
  }
});

test("peaks have unique ids, cited sources and no clash with route names", () => {
  const ids = new Set(PEAKS.map((p) => p.id));
  assert.equal(ids.size, PEAKS.length);
  const routeNames = new Set(CHECKPOINTS.map((c) => c.name));
  for (const peak of PEAKS) {
    assert.match(peak.source, /^https:\/\/en\.wikipedia\.org\/wiki\//);
    assert.ok(!routeNames.has(peak.name));
  }
});
