import { Color } from "three";

const DAY_SKY = new Color("#0b1726");
const TWILIGHT_SKY = new Color("#3a2a48");
const NIGHT_SKY = new Color("#05080f");

const HIGH_SUN = new Color("#fff1dc");
const LOW_SUN = new Color("#ff9d5c");

const DAY_AMBIENT = new Color("#c9dcf0");
const NIGHT_AMBIENT = new Color("#6f8fc4");

const SUN_INTENSITY = 2.1;
const FILL_INTENSITY = 0.35;
const NIGHT_SKY_LIGHT = 0.6;

function smoothstep(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// Light and sky for a sun elevation in degrees. Below the horizon a dim, cool
// skylight keeps the snow readable; there is no moon in the model. Sunlight
// starts 3° below the horizon because the horizon dips ~3° at summit height.
export function skyLook(elevation) {
  const daylight = smoothstep(-3, 10, elevation);
  const twilight = smoothstep(-12, -2, elevation) * (1 - smoothstep(4, 16, elevation));

  const sky = NIGHT_SKY.clone().lerp(DAY_SKY, smoothstep(-6, 15, elevation)).lerp(TWILIGHT_SKY, twilight * 0.85);

  return {
    sky,
    sunColor: LOW_SUN.clone().lerp(HIGH_SUN, smoothstep(2, 25, elevation)),
    sunIntensity: SUN_INTENSITY * daylight,
    fillIntensity: FILL_INTENSITY * daylight,
    nightIntensity: NIGHT_SKY_LIGHT * (1 - daylight),
    ambientColor: NIGHT_AMBIENT.clone().lerp(DAY_AMBIENT, smoothstep(-10, 10, elevation)),
    ambientIntensity: 0.38 + 0.17 * smoothstep(-10, 10, elevation),
  };
}
