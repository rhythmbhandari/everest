import {
  DEM_BOUNDS_UTM,
  ELEVATION_MIN,
  ELEVATION_MAX,
  WORLD_SCALE,
  VERTICAL_EXAGGERATION,
  TERRAIN_WIDTH,
  TERRAIN_DEPTH,
} from "./constants.js";
import { wgs84ToUtm45N } from "./projection.js";

// World space: 1 unit = 1 km, x east, -z north, origin at the DEM centre,
// y = 0 at ELEVATION_MIN. Mesh, markers, route and HUD all use these.

export function elevationToWorldY(meters) {
  return ((meters - ELEVATION_MIN) / WORLD_SCALE) * VERTICAL_EXAGGERATION;
}

export function worldYToElevation(y) {
  return (y / VERTICAL_EXAGGERATION) * WORLD_SCALE + ELEVATION_MIN;
}

export function geoToWorldXZ(lat, lon) {
  const { easting, northing } = wgs84ToUtm45N(lat, lon);
  return {
    x: (easting - DEM_BOUNDS_UTM.west) / WORLD_SCALE - TERRAIN_WIDTH / 2,
    z: TERRAIN_DEPTH / 2 - (northing - DEM_BOUNDS_UTM.south) / WORLD_SCALE,
  };
}

// 0 is NoData along the reprojected edges. Copy the nearest valid value along
// each row, then each column for rows that had none.
function fillNoData(values, width, height) {
  const out = Float32Array.from(values);

  const fillLine = (start, step, count) => {
    let first = -1;
    let last = -1;
    for (let k = 0; k < count; k++) {
      const i = start + k * step;
      if (out[i] > 0) {
        if (first === -1) first = k;
        last = i;
      } else if (last !== -1) {
        out[i] = out[last];
      }
    }
    for (let k = 0; k < first; k++) out[start + k * step] = out[start + first * step];
  };

  for (let y = 0; y < height; y++) fillLine(y * width, 1, width);
  for (let x = 0; x < width; x++) fillLine(x, width, height);
  return out;
}

export function createHeightField({ width, height, depth, values }) {
  const heights = fillNoData(values, width, height);
  const range = ELEVATION_MAX - ELEVATION_MIN;

  const cell = (i, j) =>
    heights[Math.min(height - 1, Math.max(0, j)) * width + Math.min(width - 1, Math.max(0, i))];

  // Bilinear, pixel-is-area: a cell's value belongs to its centre.
  function elevationAtWorld(x, z) {
    const px = ((x + TERRAIN_WIDTH / 2) / TERRAIN_WIDTH) * width - 0.5;
    const pz = ((z + TERRAIN_DEPTH / 2) / TERRAIN_DEPTH) * height - 0.5;
    const i = Math.floor(px);
    const j = Math.floor(pz);
    const fx = px - i;
    const fz = pz - j;
    const top = cell(i, j) * (1 - fx) + cell(i + 1, j) * fx;
    const bottom = cell(i, j + 1) * (1 - fx) + cell(i + 1, j + 1) * fx;
    return ELEVATION_MIN + (top * (1 - fz) + bottom * fz) * range;
  }

  function elevationAtGeo(lat, lon) {
    const { x, z } = geoToWorldXZ(lat, lon);
    return elevationAtWorld(x, z);
  }

  function surfaceAtGeo(lat, lon) {
    const { x, z } = geoToWorldXZ(lat, lon);
    return { x, y: elevationToWorldY(elevationAtWorld(x, z)), z };
  }

  const elevations = heights.map((v) => ELEVATION_MIN + v * range);

  return { width, height, depth, elevations, elevationAtWorld, elevationAtGeo, surfaceAtGeo };
}
