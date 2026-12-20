# Everest — Beyond the Clouds

Explore Mount Everest in 3D, built from real elevation data. Fly around the massif, climb the South Col route camp by camp, and check what the forecast says about the summit right now.

**[everest.rhyb.dev](https://everest.rhyb.dev)**

![Everest in 3D, with the South Col route and the climb panel](public/og.jpg)

## What's in it

- **The real mountain.** A 79 × 89 km piece of the Copernicus GLO-30 elevation model around Everest, decoded at full 16-bit precision in the browser and lit by the sun's actual position over the summit (Nepal time, or any hour you pick).
- **The climb.** Base Camp to the summit by the South Col route, with each camp's altitude, the air pressure and oxygen there, and a night count against the gradual-ascent guideline for altitude sickness.
- **Places and history.** The Khumbu Icefall, Western Cwm, South Summit and Hillary Step on the route, seven surrounding peaks, and a cited timeline from 1856 on. Every fact links to its source.
- **Mountain weather.** An opt-in GFS forecast for the summit and the high camps, interpolated between pressure levels. Nothing is requested until you ask.
- **Shareable views.** `?focus=hillary-step` (or any checkpoint, peak or landmark) opens the page there.
- **Everest Downhill.** A small skiing and snowboarding game on a fictional beginner run, at `/downhill/`.
- **Works without WebGL.** An HTML version of the expedition takes over when 3D can't run.

## Run it

You need Node 22.14 or later and pnpm (`corepack enable` gets you the right version).

```sh
pnpm install
pnpm dev      # http://localhost:5173/
```

No API keys, accounts or `.env` file needed: the terrain ships in the repo, and the weather comes from Open-Meteo's keyless free API.

| Command | What it does |
|---|---|
| `pnpm test` | Node tests: terrain decoding and orientation, checkpoint and peak heights against the terrain, the climb, the sun, the air model, weather interpolation, Downhill's physics and scoring |
| `pnpm lint` | ESLint, zero warnings |
| `pnpm build` | Production build in `dist/` |
| `pnpm check` | Checks the build: each page preloads only its own code, and the terrain licence ships with the data |

The site can live under a sub-path: `BASE=/everest/ pnpm build`. Set `SITE_URL` to its public address for link previews.

## How it works

React 18, three.js and @react-three/fiber, built with Vite. The heightmap is a 2048² 16-bit PNG decoded by a small PNG decoder of its own (browsers flatten images to 8 bits, which would turn the terrain into 32 m terraces). A worker bakes normal and colour maps from it, and the mesh puts most of its vertices along the route.

- [Architecture and decisions](docs/ARCHITECTURE.md)
- [Coordinate system](docs/COORDINATE_SYSTEM.md)
- [Terrain pipeline](docs/TERRAIN_PIPELINE.md), including how to rebuild the heightmaps from the source tiles
- [Everest Downhill](docs/DOWNHILL.md)

## Data and credits

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.
- **Weather:** [Open-Meteo](https://open-meteo.com/) (CC BY 4.0), NOAA GFS model. The free API is for non-commercial use.
- **Facts:** each one links to its source, mostly Wikipedia.

This project is not affiliated with or endorsed by Copernicus, the European Union, ESA, DLR, Airbus or Open-Meteo. If you reuse the terrain data, its licence terms come with it: see [NOTICE.md](NOTICE.md).

## Contributing

Ideas, bug reports and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

Code: [MIT](LICENSE). Data and font: see [NOTICE.md](NOTICE.md).
