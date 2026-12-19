# Terrain pipeline

How `public/heightmap.png` and `public/heightmap@1x.png` relate to the source elevation data, what the tests check, and how to rebuild them.

## Source

Copernicus GLO-30 DEM (Copernicus WorldDEM-30), 30 m posting, read from the [Copernicus DEM bucket on AWS Open Data](https://registry.opendata.aws/copernicus-dem/). The licence, the required credit and the liability notice are in [`public/terrain-license.txt`](../public/terrain-license.txt); the page shows the credit in its attribution footer. See [NOTICE.md](../NOTICE.md) for what that means for you if you reuse the maps.

## The committed files

| File | Format | Used by |
|---|---|---|
| `heightmap.png` | 2048 × 2048, 16-bit grayscale, heights rounded to 1 m steps | High tier, surface maps, tests |
| `heightmap@1x.png` | 512 × 512, 8-bit grayscale (~32 m steps) | Low tier, and the preview on the high tier |

Both cover the same area, north-up, in UTM zone 45N (EPSG:32645). The bounds and elevation range are in [`terrain/constants.js`](../src/terrain/constants.js):

- Easting 450,613.331–529,633.331 m and northing 3,041,827.049–3,130,537.049 m, so 79.02 km × 88.71 km. A 2048² cell is about 38.6 m east–west by 43.3 m north–south.
- Elevation 530.26–8,736.52 m, mapped linearly onto the full level range of each file (one 16-bit level is about 0.125 m).
- Value 0 is NoData. The committed maps have some along their reprojected edges; `terrain/heightField.js` fills it from the nearest valid cell before sampling.

Heights are rounded to 1 m (every eighth 16-bit level). GLO-30's stated vertical accuracy is under 4 m, so the rounding is invisible in the lighting and makes the file about a third smaller than a full-precision export (3.7 MB instead of 5.8 MB). A 2 m step showed grain on flat glacier.

`pnpm test` checks the files against these facts: 16-bit decoding, north-up orientation (the highest cell lies at the summit coordinate), checkpoint and peak heights against published altitudes, the stored route profile, and the 1 m step.

## Rebuilding the maps

[`scripts/terrain/build_heightmaps.py`](../scripts/terrain/build_heightmaps.py) downloads the four 1° tiles that cover the area (N27–N28, E086–E087, about 100 MB, kept in `.cache/terrain/`), merges them, reprojects them onto the bounds above (bilinear for the 2048² map, average for the 512² one), scales them to the elevation range and rounds the 16-bit map to 1 m.

```bash
python3 -m venv .venv
.venv/bin/pip install -r scripts/terrain/requirements.txt
.venv/bin/python scripts/terrain/build_heightmaps.py   # writes public/heightmap.png and public/heightmap@1x.png
pnpm test
```

It needs Python 3.10 or later; `rasterio` brings its own GDAL.

The exact crop and resampling commands behind the committed maps were not recorded, so a rebuild doesn't reproduce them byte for byte. Against the committed 2048² map a rebuild differs by 7.6 m on average (median 6 m, 99th percentile 30 m, mostly on steep faces, overall bias under 1 m) and has no NoData edge. Every test passes on a rebuild except the stored route profile, `ROUTE_ELEVATIONS` in `expedition/route.js`, which is checked to within 1 m of the map. If you replace the maps, sample the new map along `ROUTE_LINE` and update those values in the same change.

## Using this for another mountain

Change the bounds and the elevation range in the script and in `terrain/constants.js`, and the tile list in the script. Keep the projection's UTM zone right for the area (`terrain/projection.js` is fixed to zone 45N).
