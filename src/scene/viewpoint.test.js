import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { LANDMARKS } from "../discover/landmarks.js";
import { PEAKS } from "../discover/peaks.js";
import { CHECKPOINTS } from "../expedition/route.js";
import { createHeightField, elevationToWorldY } from "../terrain/heightField.js";
import { decodeGrayPng } from "../terrain/png.js";
import { findViewpoint, hasLineOfSight } from "./viewpoint.js";

const url = new URL("../../public/heightmap.png", import.meta.url);
const field = createHeightField(await decodeGrayPng(new Uint8Array(readFileSync(url)), (data) => inflateSync(data)));
const surfaceY = (x, z) => elevationToWorldY(field.elevationAtWorld(x, z));
const HEADINGS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);

// Distances and elevation angle as used by the camera rig.
const places = [
  ...CHECKPOINTS.map((c) => ({ id: c.id, ...field.surfaceAtGeo(c.lat, c.lon), distance: 4.2 })),
  ...PEAKS.map((p) => ({ id: p.id, ...field.surfaceAtGeo(p.lat, p.lon), distance: 9 })),
  ...LANDMARKS.map((l) => ({ id: l.id, ...field.surfaceAtGeo(l.lat, l.lon), distance: 3.5 })),
];

test("the Western Cwm is hidden from some headings at the default angle", () => {
  const c2 = places.find((p) => p.id === "c2");
  const blocked = HEADINGS.filter((heading) => {
    const flat = c2.distance * Math.cos(0.62);
    const from = { x: c2.x + flat * Math.sin(heading), y: c2.y + c2.distance * Math.sin(0.62), z: c2.z + flat * Math.cos(heading) };
    return !hasLineOfSight(surfaceY, from, c2);
  });
  assert.ok(blocked.length > 0);
});

test("every checkpoint, peak and landmark gets a clear view from any heading", () => {
  for (const place of places) {
    for (const heading of HEADINGS) {
      const position = findViewpoint({ surfaceY, target: place, distance: place.distance, heading, elevation: 0.62 });
      assert.ok(hasLineOfSight(surfaceY, position, place), `${place.id} from ${heading.toFixed(2)}`);
      const range = Math.hypot(position.x - place.x, position.y - place.y, position.z - place.z);
      assert.ok(Math.abs(range - place.distance) < 1e-9, place.id);
    }
  }
});
