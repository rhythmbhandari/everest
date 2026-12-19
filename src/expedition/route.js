// Base Camp and Camp IV use published coordinates (Wikipedia, "Everest base
// camps" and "South Col"); the summit cell matches the DEM maximum. No
// published coordinates exist for Camps I–III: they sit where a least-cost
// path over the DEM first reaches each camp's published altitude, and are
// marked "derived". `elevation` is the published altitude, not the DEM value.

export const CHECKPOINTS = [
  {
    id: "bc",
    name: "Base Camp",
    elevation: 5364,
    lat: 28.0072,
    lon: 86.8594,
    positionSource: "published",
    description:
      "A seasonal tent city on the moraine of the Khumbu Glacier. Climbers spend weeks here acclimatising before entering the icefall.",
  },
  {
    id: "c1",
    name: "Camp I",
    elevation: 6065,
    lat: 27.98903,
    lon: 86.88014,
    positionSource: "derived",
    description:
      "Above the Khumbu Icefall, a shifting maze of seracs and crevasses crossed on fixed ladders, usually before dawn when the ice is most stable.",
  },
  {
    id: "c2",
    name: "Camp II",
    elevation: 6400,
    lat: 27.97849,
    lon: 86.89584,
    positionSource: "derived",
    description:
      "Advanced Base Camp in the Western Cwm, a glacial valley that traps sunlight. Expeditions rest and cook here between rotations.",
  },
  {
    id: "c3",
    name: "Camp III",
    elevation: 7162,
    lat: 27.97498,
    lon: 86.91899,
    positionSource: "derived",
    description:
      "Tent platforms cut into the steep blue ice of the Lhotse Face. Many climbers begin using supplemental oxygen here.",
  },
  {
    id: "c4",
    name: "Camp IV · South Col",
    elevation: 7906,
    lat: 27.975,
    lon: 86.932083,
    positionSource: "published",
    description:
      "A windswept saddle between Everest and Lhotse, at the edge of the death zone. Summit pushes leave around midnight.",
  },
  {
    id: "sum",
    name: "Summit",
    elevation: 8849,
    lat: 27.9881,
    lon: 86.925,
    positionSource: "published",
    description:
      "The highest point on Earth, 8,848.86 m by the 2020 joint Nepal–China survey. Reached via the Southeast Ridge, the South Summit and the Hillary Step.",
  },
];

// Least-cost DEM path Base Camp → South Col → Summit, every sixth cell.
export const ROUTE_LINE = [
  [28.00739, 86.85932], [28.00661, 86.86167], [28.00466, 86.86403], [28.0027, 86.86639],
  [28.00192, 86.86874], [28.00114, 86.8707], [27.99919, 86.87031], [27.99763, 86.87149],
  [27.99724, 86.87385], [27.99528, 86.87503], [27.99372, 86.87581], [27.99137, 86.87778],
  [27.98903, 86.88014], [27.98669, 86.88249], [27.98434, 86.88406], [27.98278, 86.88642],
  [27.98083, 86.88878], [27.98005, 86.89113], [27.97848, 86.89349], [27.97849, 86.89584],
  [27.97771, 86.8982], [27.97536, 86.90055], [27.97419, 86.90291], [27.97184, 86.90526],
  [27.96989, 86.90762], [27.96872, 86.90997], [27.96872, 86.91233], [27.96951, 86.91468],
  [27.97107, 86.91664], [27.97342, 86.9186], [27.97498, 86.91899], [27.97576, 86.91978],
  [27.97342, 86.92213], [27.97342, 86.92331], [27.9742, 86.92409], [27.9742, 86.92566],
  [27.97342, 86.92723], [27.97342, 86.92841], [27.9746, 86.93076], [27.97616, 86.93076],
  [27.97851, 86.93076], [27.98085, 86.93194], [27.98164, 86.93115], [27.98242, 86.93036],
  [27.98281, 86.9284], [27.98359, 86.92723], [27.98437, 86.92644], [27.98593, 86.92487],
  [27.9875, 86.92487], [27.98828, 86.92487], [27.9881, 86.925],
];

// DEM elevation in metres at each ROUTE_LINE point (bilinear on the 16-bit
// heightmap). The 30 m grid rounds off the summit, so the last value is below
// the surveyed 8,848.86 m.
export const ROUTE_ELEVATIONS = [
  5319, 5331, 5355, 5396, 5465, 5548, 5632, 5707, 5773, 5862, 5935, 6010, 6067,
  6121, 6187, 6222, 6264, 6312, 6372, 6399, 6452, 6514, 6559, 6606, 6679, 6732,
  6784, 6858, 6952, 7079, 7168, 7255, 7361, 7466, 7542, 7632, 7715, 7800, 7853,
  7891, 7975, 8072, 8170, 8244, 8341, 8433, 8515, 8599, 8675, 8718, 8705,
];

export const ATTRIBUTION =
  "Terrain produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Camps I–III are approximate positions derived from the terrain.";
