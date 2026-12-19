#!/usr/bin/env python3
"""Build public/heightmap.png and public/heightmap@1x.png from Copernicus GLO-30.

Downloads the four 1° GLO-30 tiles that cover the area from the Copernicus
DEM bucket on AWS Open Data (no account needed), reprojects them to UTM zone
45N (EPSG:32645) over the bounds in src/terrain/constants.js, and writes:

- heightmap.png: 2048 x 2048, 16-bit grayscale, heights rounded to 1 m steps
- heightmap@1x.png: 512 x 512, 8-bit grayscale (about 32 m steps)

Elevations 530.26-8736.52 m map linearly onto 1..max of each format. Value 0
is NoData. Run `pnpm test` afterwards: the tests check orientation, the 1 m
step, and checkpoint and peak heights against published altitudes.

Usage:
    python3 -m venv .venv && .venv/bin/pip install -r scripts/terrain/requirements.txt
    .venv/bin/python scripts/terrain/build_heightmaps.py [--out public] [--cache .cache/terrain]

The data is Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence
and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and
ESA; all rights reserved. See public/terrain-license.txt.
"""

import argparse
import urllib.request
from pathlib import Path

import numpy as np
import rasterio
from rasterio.merge import merge
from rasterio.transform import from_bounds
from rasterio.warp import Resampling, reproject

# Keep in step with src/terrain/constants.js.
WEST, EAST = 450613.331, 529633.331
SOUTH, NORTH = 3041827.049, 3130537.049
ELEVATION_MIN, ELEVATION_MAX = 530.26, 8736.52
CRS = "EPSG:32645"

TILES = [(27, 86), (27, 87), (28, 86), (28, 87)]
BUCKET = "https://copernicus-dem-30m.s3.amazonaws.com"
LEVELS_PER_STEP = 8  # 16-bit levels per rounding step, about 1 m


def tile_url(lat, lon):
    name = f"Copernicus_DSM_COG_10_N{lat:02d}_00_E{lon:03d}_00_DEM"
    return f"{BUCKET}/{name}/{name}.tif"


def download(cache):
    cache.mkdir(parents=True, exist_ok=True)
    paths = []
    for lat, lon in TILES:
        url = tile_url(lat, lon)
        path = cache / url.rsplit("/", 1)[1]
        if not path.exists():
            print(f"downloading {path.name}")
            urllib.request.urlretrieve(url, path)
        paths.append(path)
    return paths


def reprojected(paths, size, resampling):
    sources = [rasterio.open(path) for path in paths]
    try:
        mosaic, transform = merge(sources)
        crs = sources[0].crs
    finally:
        for source in sources:
            source.close()

    heights = np.full((size, size), np.nan, dtype=np.float32)
    reproject(
        source=mosaic[0].astype(np.float32),
        destination=heights,
        src_transform=transform,
        src_crs=crs,
        src_nodata=np.nan,
        dst_transform=from_bounds(WEST, SOUTH, EAST, NORTH, size, size),
        dst_crs=CRS,
        dst_nodata=np.nan,
        resampling=resampling,
    )
    return heights


def encode(heights, top):
    """Elevations to 1..top, with 0 for NoData."""
    data = np.isfinite(heights)
    scaled = np.zeros(heights.shape, dtype=np.float64)
    scaled[data] = (heights[data] - ELEVATION_MIN) / (ELEVATION_MAX - ELEVATION_MIN) * top
    return np.where(data, np.clip(np.round(scaled), 1, top), 0)


def write_png(path, values, dtype):
    with rasterio.open(
        path, "w", driver="PNG", width=values.shape[1], height=values.shape[0],
        count=1, dtype=dtype, ZLEVEL=9,
    ) as png:
        png.write(values.astype(dtype), 1)
    Path(f"{path}.aux.xml").unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--out", default="public", help="folder to write the PNGs to (default public)")
    parser.add_argument("--cache", default=".cache/terrain", help="where downloaded tiles are kept")
    args = parser.parse_args()

    paths = download(Path(args.cache))
    out = Path(args.out)

    high = encode(reprojected(paths, 2048, Resampling.bilinear), 65535)
    data = high > 0
    top_step = 65535 // LEVELS_PER_STEP * LEVELS_PER_STEP
    high[data] = np.clip(np.round(high[data] / LEVELS_PER_STEP) * LEVELS_PER_STEP, LEVELS_PER_STEP, top_step)
    write_png(out / "heightmap.png", high, "uint16")

    low = encode(reprojected(paths, 512, Resampling.average), 255)
    write_png(out / "heightmap@1x.png", low, "uint8")

    print(f"wrote {out / 'heightmap.png'} and {out / 'heightmap@1x.png'}")
    print("optional: optipng -o5 on both files makes them a little smaller")


if __name__ == "__main__":
    main()
