// Named places on the South Col route, with coordinates from each Wikipedia
// article (December 2026). Elevations are the articles' figures; the 30 m DEM
// reads lower on the narrow summit ridge. Tests check each lies on the route.

export const LANDMARKS = [
  {
    id: "icefall",
    name: "Khumbu Icefall",
    lat: 27.99583333,
    lon: 86.87277778,
    elevation: "5,486 m",
    fact: "At the head of the Khumbu Glacier and the foot of the Western Cwm, not far above Base Camp. It is regarded as one of the most dangerous sections of the South Col route.",
    source: "https://en.wikipedia.org/wiki/Khumbu_Icefall",
  },
  {
    id: "cwm",
    name: "Western Cwm",
    lat: 27.98083333,
    lon: 86.89805556,
    elevation: "6,000–6,800 m",
    fact: "A broad glacial valley ending at the foot of the Lhotse Face, named by George Mallory in 1921. Its snow slopes reflect sunlight and warm the basin despite the altitude.",
    source: "https://en.wikipedia.org/wiki/Western_Cwm",
  },
  {
    id: "south-summit",
    name: "South Summit",
    lat: 27.985,
    lon: 86.92583333,
    elevation: "8,749 m",
    fact: "A subsidiary peak between the South Col and the main summit. It is higher than K2 but not counted as a separate mountain, as its prominence is only 11 m.",
    source: "https://en.wikipedia.org/wiki/South_Summit",
  },
  {
    id: "hillary-step",
    name: "Hillary Step",
    lat: 27.9871066,
    lon: 86.9256306,
    elevation: "8,790 m",
    fact: "A 12 m rock face on the southeast ridge, halfway between the South Summit and the top, and the most technically difficult part of the Nepal-side route. It was reported destroyed by the April 2015 earthquake.",
    source: "https://en.wikipedia.org/wiki/Hillary_Step",
  },
];
