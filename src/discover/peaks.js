// Summit coordinates, elevations and first ascents from each peak's
// Wikipedia infobox (December 2026). Tests check every position against a
// DEM summit nearby.

export const PEAKS = [
  {
    id: "lhotse",
    name: "Lhotse",
    elevation: 8516,
    lat: 27.9617,
    lon: 86.9333,
    fact: "The fourth-highest mountain on Earth, joined to Everest by the South Col. First climbed on 18 May 1956 by Fritz Luchsinger and Ernst Reiss.",
    source: "https://en.wikipedia.org/wiki/Lhotse",
  },
  {
    id: "nuptse",
    name: "Nuptse",
    elevation: 7861,
    lat: 27.9664,
    lon: 86.89,
    fact: "Its long ridge walls in the Western Cwm from the south. First climbed on 16 May 1961 by Dennis Davis and Sherpa Tashi of a British expedition.",
    source: "https://en.wikipedia.org/wiki/Nuptse",
  },
  {
    id: "changtse",
    name: "Changtse",
    elevation: 7543,
    lat: 28.02528,
    lon: 86.91417,
    fact: "Everest's northern neighbour in Tibet, linked to it by the North Col. First officially climbed on 14 October 1982 by a German expedition.",
    source: "https://en.wikipedia.org/wiki/Changtse",
  },
  {
    id: "pumori",
    name: "Pumori",
    elevation: 7165,
    lat: 28.0156,
    lon: 86.8281,
    fact: "Stands 3 km west of Everest Base Camp. First climbed on 17 May 1962 by Gerhard Lenser of a German-Swiss expedition.",
    source: "https://en.wikipedia.org/wiki/Pumori",
  },
  {
    id: "ama-dablam",
    name: "Ama Dablam",
    elevation: 6812,
    lat: 27.86111,
    lon: 86.86111,
    fact: "A landmark on the trek to Base Camp. First climbed on 13 March 1961 by Mike Gill, Barry Bishop, Mike Ward and Wally Romanes.",
    source: "https://en.wikipedia.org/wiki/Ama_Dablam",
  },
  {
    id: "makalu",
    name: "Makalu",
    elevation: 8485,
    lat: 27.88972,
    lon: 87.08889,
    fact: "The fifth-highest mountain on Earth, 19 km south-east of Everest. First climbed on 15 May 1955 by Lionel Terray and Jean Couzy.",
    source: "https://en.wikipedia.org/wiki/Makalu",
  },
  {
    id: "cho-oyu",
    name: "Cho Oyu",
    elevation: 8188,
    lat: 28.09417,
    lon: 86.66083,
    fact: "The sixth-highest mountain on Earth, on the Nepal–Tibet border to the west. First climbed on 19 October 1954 by Herbert Tichy, Joseph Jöchler and Pasang Dawa Lama.",
    source: "https://en.wikipedia.org/wiki/Cho_Oyu",
  },
];
