# Notices

The code in this repository is MIT licensed (see [LICENSE](LICENSE)). Some of the data and assets it ships with come from others, under their own terms. If you reuse them, those terms come with them.

## Terrain: Copernicus GLO-30

`public/heightmap.png` and `public/heightmap@1x.png` contain cropped, reprojected, resampled and quantized elevation data from the Copernicus GLO-30 DEM:

> Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.
>
> The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.

The licence allows reproduction, distribution, public display, and adaptation free of charge. In return, anyone who distributes the data or something made from it must:

- show the credit above (the app does, in its attribution footer),
- include the liability notice above,
- not suggest that their work is endorsed by the Copernicus programme, the European Union, ESA, DLR or Airbus,
- pass these same obligations on to anyone they distribute it to.

This project is not affiliated with or endorsed by any of them. The full credit and the licence link are in [`public/terrain-license.txt`](public/terrain-license.txt), which the build copies next to the maps.

## Weather: Open-Meteo

The "Mountain weather" panel loads the NOAA GFS forecast from [Open-Meteo](https://open-meteo.com/) only when a visitor presses "Load forecast". The data is licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and the panel credits it. Open-Meteo's free API is for non-commercial use (up to 10,000 calls a day). If you run a fork commercially, you need one of [their API plans](https://open-meteo.com/en/pricing). Paid plans use an API key: keep it on a small server that forwards the request, not in the browser code.

## Facts and history

Peak, landmark and checkpoint positions, altitudes and the history timeline are short facts in this project's own words, each linked to the page it comes from (mostly Wikipedia). No text is copied from those pages. Camps I to III are derived from the terrain and marked as approximate.

## Font: Fira Code

`public/fonts/fira-code.woff2` is Fira Code, © The Fira Code Project Authors, under the SIL Open Font License 1.1 ([`public/fonts/OFL.txt`](public/fonts/OFL.txt)).
