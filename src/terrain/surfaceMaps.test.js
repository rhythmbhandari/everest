import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { TERRAIN_DEPTH, TERRAIN_WIDTH } from "./constants.js";
import { createHeightField, geoToWorldXZ } from "./heightField.js";
import { decodeGrayPng } from "./png.js";
import { buildSurfaceMaps } from "./surfaceMaps.js";

const url = new URL("../../public/heightmap.png", import.meta.url);
const field = createHeightField(await decodeGrayPng(new Uint8Array(readFileSync(url)), (data) => inflateSync(data)));
const maps = buildSurfaceMaps(field);

function texelAt(lat, lon) {
  const { x, z } = geoToWorldXZ(lat, lon);
  const i = Math.floor(((x + TERRAIN_WIDTH / 2) / TERRAIN_WIDTH) * maps.width);
  const j = Math.floor(((z + TERRAIN_DEPTH / 2) / TERRAIN_DEPTH) * maps.height);
  return (j * maps.width + i) * 4;
}

const decodeNormal = (p) => [0, 1, 2].map((c) => (maps.normals[p + c] - 128) / 127.5);

test("maps cover the heightmap at full resolution", () => {
  assert.equal(maps.width, field.width);
  assert.equal(maps.normals.length, field.width * field.height * 4);
  assert.equal(maps.colors.length, maps.normals.length);
});

test("normals are unit length and face upwards", () => {
  for (let p = 0; p < maps.normals.length; p += 4 * 9973) {
    const [x, y, z] = decodeNormal(p);
    assert.ok(Math.abs(Math.hypot(x, y, z) - 1) < 0.02);
    assert.ok(y > 0);
  }
});

test("the Lhotse face below Camp III faces west", () => {
  const [x, y] = decodeNormal(texelAt(27.97498, 86.91899));
  assert.ok(x < 0, `normal x ${x.toFixed(2)}`);
  assert.ok(y < 0.95, `normal y ${y.toFixed(2)} is too flat for the face`);
});

test("the summit is snow and the southern lowlands are not", () => {
  const brightness = (p) => maps.colors[p] + maps.colors[p + 1] + maps.colors[p + 2];
  const summit = texelAt(27.9881, 86.925);
  const lowland = texelAt(27.55, 86.7); // ~1,590 m
  assert.ok(brightness(summit) > 600, `summit brightness ${brightness(summit)}`);
  assert.ok(brightness(lowland) < 400, `lowland brightness ${brightness(lowland)}`);
});
