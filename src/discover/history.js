// Dates, names and figures as stated on the cited Wikipedia pages (checked
// December 2026). `place` links an entry to a checkpoint already on the map;
// entries without a mapped location have none.

export const HISTORY = [
  {
    id: "peak-xv",
    year: 1856,
    title: "Peak XV is the highest",
    text: "Radhanath Sikdar calculated the height of Peak XV at 29,000 ft (8,839 m). The result was announced in 1856, and surveyor Andrew Waugh named the peak after Sir George Everest.",
    source: "https://en.wikipedia.org/wiki/Radhanath_Sikdar",
    place: { checkpoint: "sum" },
  },
  {
    id: "mallory-irvine",
    year: 1924,
    title: "Mallory and Irvine",
    text: "George Mallory and Andrew Irvine set out on a final summit attempt on 8 June 1924 and never returned.",
    source: "https://en.wikipedia.org/wiki/Mount_Everest",
    place: null,
  },
  {
    id: "first-ascent",
    year: 1953,
    title: "First ascent",
    text: "Tenzing Norgay and Edmund Hillary reached the summit at 11:30 am on 29 May 1953 by the South Col route. Tenzing, a Sherpa, had been to Everest six times before.",
    source: "https://en.wikipedia.org/wiki/1953_British_Mount_Everest_expedition",
    place: { checkpoint: "sum" },
  },
  {
    id: "tabei",
    year: 1975,
    title: "First woman on the summit",
    text: "Junko Tabei reached the summit on 16 May 1975 by the 1953 route, twelve days after an avalanche struck her team's camp. Sherpa guide Ang Tsering climbed with her to the top.",
    source: "https://en.wikipedia.org/wiki/Junko_Tabei",
    place: { checkpoint: "sum" },
  },
  {
    id: "national-park",
    year: 1976,
    title: "Sagarmatha National Park",
    text: "Established on 19 July 1976 and inscribed as a Natural World Heritage Site in 1979, the park protects 1,148 km² of the Khumbu region around Everest.",
    source: "https://en.wikipedia.org/wiki/Sagarmatha_National_Park",
    place: null,
  },
  {
    id: "no-oxygen",
    year: 1978,
    title: "Without supplemental oxygen",
    text: "Reinhold Messner and Peter Habeler reached the summit on 8 May 1978 without supplemental oxygen. Messner stood on top again on 20 August 1980, alone.",
    source: "https://en.wikipedia.org/wiki/Reinhold_Messner",
    place: { checkpoint: "sum" },
  },
  {
    id: "icefall-avalanche",
    year: 2014,
    title: "Khumbu Icefall avalanche",
    text: "On 18 April 2014 a serac collapse above the Khumbu Icefall killed sixteen Nepali climbing guides, most of them Sherpas.",
    source: "https://en.wikipedia.org/wiki/2014_Mount_Everest_avalanche",
    place: null,
  },
  {
    id: "height-2020",
    year: 2020,
    title: "8,848.86 m",
    text: "A joint survey by Nepalese and Chinese authorities measured the summit at 8,848.86 m, the height shown here rounded to 8,849 m.",
    source: "https://en.wikipedia.org/wiki/Mount_Everest",
    place: { checkpoint: "sum" },
  },
];

export const HERITAGE = [
  {
    id: "names",
    title: "Sagarmatha and Chomolungma",
    text: "In Nepali the mountain is Sagarmāthā, “head in the sky”. In Tibetan it is Qomolangma, “holy mother”.",
    source: "https://en.wikipedia.org/wiki/Mount_Everest",
  },
  {
    id: "sherpa-people",
    title: "The Sherpa people",
    text: "The name comes from the Tibetan shar, “east”, and pa, “people”. Oral history tells of four clans who migrated from Kham to Solukhumbu, the district around Everest.",
    source: "https://en.wikipedia.org/wiki/Sherpa_people",
  },
  {
    id: "sherpa-climbers",
    title: "Sherpa climbers",
    text: "Sherpa climbers have been central to the first ascents of many Himalayan peaks. With her tenth ascent in 2022, Lhakpa Sherpa became the woman who has climbed Everest most often.",
    source: "https://en.wikipedia.org/wiki/Sherpa_people",
  },
];
