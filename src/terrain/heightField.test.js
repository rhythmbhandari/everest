import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { CHECKPOINTS } from "../expedition/route.js";
import { ELEVATION_MIN, TERRAIN_DEPTH, TERRAIN_WIDTH } from "./constants.js";
import { createHeightField, elevationToWorldY, geoToWorldXZ, worldYToElevation } from "./heightField.js";
import { decodeGrayPng } from "./png.js";

const heightmapUrl = new URL("../../public/heightmap.png", import.meta.url);
const decoded = await decodeGrayPng(new Uint8Array(readFileSync(heightmapUrl)), (data) => inflateSync(data));
const field = createHeightField(decoded);

test("elevation mapping round-trips with the DEM minimum at y = 0", () => {
  assert.equal(elevationToWorldY(ELEVATION_MIN), 0);
  for (const m of [530, 5364, 8849]) {
    assert.ok(Math.abs(worldYToElevation(elevationToWorldY(m)) - m) < 1e-6);
  }
});

test("heightmap decodes at 16-bit precision", () => {
  assert.equal(decoded.depth, 16);
  assert.equal(decoded.width, 2048);
  const levels = new Set();
  for (let i = 0; i < decoded.values.length; i += 97) levels.add(decoded.values[i]);
  assert.ok(levels.size > 1000, `only ${levels.size} distinct heights`);
});

test("heightmap is rounded to 1 m steps (scripts/terrain/build_heightmaps.py)", () => {
  // The decoder returns level / 65535; Float32 keeps each level to well within ±0.01.
  const offStep = decoded.values.findIndex((v) => Math.round(v * 0xffff) % 8 !== 0);
  assert.equal(offStep, -1, `level ${Math.round(decoded.values[offStep] * 0xffff)} at cell ${offStep} is not a multiple of 8`);
});

test("DEM is north-up: its highest cell is at the summit", () => {
  let highest = 0;
  decoded.values.forEach((v, i) => {
    if (v > decoded.values[highest]) highest = i;
  });
  const cellX = highest % decoded.width;
  const cellZ = Math.floor(highest / decoded.width);

  const { x, z } = geoToWorldXZ(27.9881, 86.925);
  const summitX = ((x + TERRAIN_WIDTH / 2) / TERRAIN_WIDTH) * decoded.width - 0.5;
  const summitZ = ((z + TERRAIN_DEPTH / 2) / TERRAIN_DEPTH) * decoded.height - 0.5;
  const offset = Math.hypot(summitX - cellX, summitZ - cellZ);
  assert.ok(offset < 4, `summit is ${offset.toFixed(1)} cells from the DEM maximum`);
});

test("checkpoints sit on terrain near their published altitude and climb in order", () => {
  const sampled = CHECKPOINTS.map((c) => field.elevationAtGeo(c.lat, c.lon));
  CHECKPOINTS.forEach((c, i) => {
    // ~39 m cells smooth peaks and cols, so the summit gets more slack.
    const tolerance = i === CHECKPOINTS.length - 1 ? 200 : 120;
    assert.ok(Math.abs(sampled[i] - c.elevation) < tolerance, `${c.name}: DEM ${sampled[i].toFixed(0)} m, published ${c.elevation} m`);
  });
  sampled.slice(1).forEach((m, i) => assert.ok(m > sampled[i], `${CHECKPOINTS[i + 1].name} is not above ${CHECKPOINTS[i].name}`));
});
