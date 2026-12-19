import { TERRAIN_DEPTH, TERRAIN_WIDTH, VERTICAL_EXAGGERATION, WORLD_SCALE } from "./constants.js";

// Linear RGB, matching three.js's working colour space.
const LOWLAND = srgbToLinear([0x4b, 0x5a, 0x3c]);
const ROCK = srgbToLinear([0x6e, 0x65, 0x5c]);
const DARK_ROCK = srgbToLinear([0x4a, 0x44, 0x40]);
const SNOW = srgbToLinear([0xe9, 0xee, 0xf4]);

const LINEAR_TO_SRGB = new Uint8Array(4096).map((_, i) => {
  const c = i / 4095;
  const s = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
  return Math.round(s * 255);
});

function srgbToLinear(rgb) {
  return rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
}

function smoothstep(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function mix(target, color, t) {
  target[0] += (color[0] - target[0]) * t;
  target[1] += (color[1] - target[1]) * t;
  target[2] += (color[2] - target[2]) * t;
}

// `flatness` is the y component of the exaggerated surface normal.
export function surfaceColor(target, elevation, flatness) {
  target[0] = LOWLAND[0];
  target[1] = LOWLAND[1];
  target[2] = LOWLAND[2];
  mix(target, ROCK, smoothstep(3800, 4800, elevation));
  mix(target, DARK_ROCK, smoothstep(0.9, 0.6, flatness) * 0.6);
  const snowLine = 5000 + (1 - flatness) * 2600;
  mix(target, SNOW, smoothstep(snowLine, snowLine + 700, elevation) * smoothstep(0.35, 0.85, flatness));
  return target;
}

// Per-texel object-space normals and colours at the heightmap's resolution,
// so lighting and snow follow the DEM rather than the coarser mesh. Rows run
// north to south, matching v = (z + depth / 2) / depth.
export function buildSurfaceMaps(field) {
  const { width, height } = field;
  const heights = field.elevations;

  const cellX = TERRAIN_WIDTH / width;
  const cellZ = TERRAIN_DEPTH / height;
  const yScale = VERTICAL_EXAGGERATION / WORLD_SCALE;

  const normals = new Uint8Array(width * height * 4);
  const colors = new Uint8Array(width * height * 4);
  const color = [0, 0, 0];

  for (let j = 0; j < height; j++) {
    const up = Math.max(0, j - 1);
    const down = Math.min(height - 1, j + 1);
    for (let i = 0; i < width; i++) {
      const left = Math.max(0, i - 1);
      const right = Math.min(width - 1, i + 1);
      const k = j * width + i;

      // Sobel gradient: smooths single-cell DEM noise that a plain central
      // difference would amplify into visible speckle.
      const r0 = up * width;
      const r1 = j * width;
      const r2 = down * width;
      const gx =
        heights[r0 + right] + 2 * heights[r1 + right] + heights[r2 + right] -
        (heights[r0 + left] + 2 * heights[r1 + left] + heights[r2 + left]);
      const gz =
        heights[r2 + left] + 2 * heights[r2 + i] + heights[r2 + right] -
        (heights[r0 + left] + 2 * heights[r0 + i] + heights[r0 + right]);
      const dx = (gx * yScale) / (4 * (right - left) * cellX);
      const dz = (gz * yScale) / (4 * (down - up) * cellZ);
      const inverseLength = 1 / Math.sqrt(dx * dx + 1 + dz * dz);
      const nx = -dx * inverseLength;
      const ny = inverseLength;
      const nz = -dz * inverseLength;

      const p = k * 4;
      normals[p] = (nx * 127.5 + 128) | 0;
      normals[p + 1] = (ny * 127.5 + 128) | 0;
      normals[p + 2] = (nz * 127.5 + 128) | 0;
      normals[p + 3] = 255;

      surfaceColor(color, heights[k], ny);
      colors[p] = LINEAR_TO_SRGB[(color[0] * 4095 + 0.5) | 0];
      colors[p + 1] = LINEAR_TO_SRGB[(color[1] * 4095 + 0.5) | 0];
      colors[p + 2] = LINEAR_TO_SRGB[(color[2] * 4095 + 0.5) | 0];
      colors[p + 3] = 255;
    }
  }

  return { width, height, normals, colors };
}
