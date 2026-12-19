# Everest coordinate system

One mapping places the terrain, checkpoints, peaks, landmarks, route, camera readouts and sun. It lives in [`terrain/heightField.js`](../src/terrain/heightField.js), with constants in [`terrain/constants.js`](../src/terrain/constants.js). Paths below are relative to `src/`.

## Frames

| Frame | Units and axes | Where |
|---|---|---|
| Geographic | WGS84 latitude and longitude, degrees | Data files: `expedition/route.js`, `discover/peaks.js`, `discover/landmarks.js` |
| Projected | UTM zone 45N (EPSG:32645), metres, easting and northing | `terrain/projection.js`, DEM bounds |
| World | 1 unit = 1 km. x east, y up, −z north. Origin at the centre of the DEM, y = 0 at 530 m | Three.js scene |
| Heightmap | Cell (column, row), row 0 at the north edge | `terrain/png.js`, `heightField.js` |

## Geographic → projected

`wgs84ToUtm45N(lat, lon)` uses the Krüger series to fourth order on the WGS84 ellipsoid (central meridian 87° E, scale 0.9996, false easting 500,000 m), which is accurate to well under a metre inside the zone. No library is involved.

## Projected → world (horizontal)

```
x = (easting  − 450,613.331) / 1000 − 79.02 / 2
z = 88.71 / 2 − (northing − 3,041,827.049) / 1000
```

The DEM spans 79.02 km east–west and 88.71 km north–south, so x runs from −39.51 to 39.51 and z from −44.355 (north edge) to 44.355 (south edge).

North in the scene is UTM grid north. Grid convergence here is (λ − 87°) · sin φ: about −0.04° at the summit and −0.2° at the DEM's western edge. The compass, the "Face north" turn and the sun ignore it.

## Elevation → world (vertical)

```
y = (elevation − 530) / 1000 × 1.5
elevation = y / 1.5 × 1000 + 530
```

The 1.5× vertical exaggeration applies to everything drawn on the surface, so pins and the route stay on the ground. The camera altitude readout uses the inverse and so reports real metres. The summit at 8,849 m sits at y ≈ 12.5.

## Sampling the heightmap

- A heightmap level `v / max` (max 65,535 for 16-bit, 255 for 8-bit) maps linearly to 530–8,737 m (`ELEVATION_MIN`, `ELEVATION_MAX`). The export's measured range was 530.26–8,736.52 m, and the exact scaling GDAL used was not recorded (see [TERRAIN_PIPELINE.md](TERRAIN_PIPELINE.md)). If the export scaled that measured range onto the full level range, the rounded constants read up to about 0.5 m off, which is the same size as the 1 m rounding of the full map.
- Cells are pixel-is-area: a cell's value belongs to its centre. `elevationAtWorld(x, z)` converts to cell coordinates (`(x / width + 0.5) × columns − 0.5`) and interpolates bilinearly.
- 0 is NoData along the reprojected edges. Each row copies its nearest valid value, then columns fill rows that had none, before any sampling.
- A 2048² cell is about 38.6 m east–west by 43.3 m north–south; a 512² cell is four times that.

## Directions

| Quantity | Convention | Code |
|---|---|---|
| Camera bearing | Clockwise from north: `atan2(dir.x, −dir.z)` | `scene/AltitudeTracker.jsx` |
| Sun azimuth | Clockwise from north (NOAA) | `lighting/sun.js` |
| Sun direction | `(sin az · cos el, sin el, −cos az · cos el)` | `sunDirection` in `lighting/sun.js` |

## Where things are placed

- Base Camp, South Col and the summit use published coordinates. Camps I–III have none, so they sit where a least-cost DEM path from Base Camp to the South Col first reaches their published altitudes. The page marks them approximate.
- Peaks and landmarks use cited coordinates, and their pins sit on the sampled DEM surface (`surfaceAtGeo`).
- Labels show published altitudes. The DEM's own values differ: its highest cell is 8,734.7 m against the 8,848.86 m survey, consistent with ~40 m cells and a radar surface.

## Tests

`pnpm test` checks the mapping round trip, north-up orientation (the highest cell lies at the summit coordinate), checkpoint heights against published altitudes, peaks against DEM summits, landmark offsets from the route, and the heightmap's 1 m step.
