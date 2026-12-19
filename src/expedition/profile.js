import { geoToWorldXZ } from "../terrain/heightField.js";
import { LANDMARKS } from "../discover/landmarks.js";
import { CHECKPOINTS, ROUTE_ELEVATIONS, ROUTE_LINE } from "./route.js";

// Distance along the route (km, on the UTM grid) against DEM elevation, with
// each checkpoint and landmark pinned to its nearest route point.
export function buildRouteProfile(
  line = ROUTE_LINE,
  elevations = ROUTE_ELEVATIONS,
  checkpoints = CHECKPOINTS,
  landmarks = LANDMARKS,
) {
  const xz = line.map(([lat, lon]) => geoToWorldXZ(lat, lon));
  let distance = 0;
  const points = xz.map((p, i) => {
    if (i > 0) distance += Math.hypot(p.x - xz[i - 1].x, p.z - xz[i - 1].z);
    return { distance, elevation: elevations[i] };
  });

  const pin = (place) => {
    const c = geoToWorldXZ(place.lat, place.lon);
    let index = 0;
    let best = Infinity;
    xz.forEach((p, i) => {
      const d = Math.hypot(p.x - c.x, p.z - c.z);
      if (d < best) {
        best = d;
        index = i;
      }
    });
    return { id: place.id, index, offset: best, ...points[index] };
  };

  return { points, checkpoints: checkpoints.map(pin), landmarks: landmarks.map(pin), length: distance };
}

export const ROUTE_PROFILE = buildRouteProfile();
