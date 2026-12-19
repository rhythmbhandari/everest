// Handling for each gear. Game tuning, not measured equipment data.
//
// - `edgeLag`: seconds for the edge to follow the steering input. Skis switch
//   edges almost at once; a board rolls from heel to toe more slowly.
// - `turnRate`: heading change in rad/s at full edge and speed. Skis turn
//   tighter; a board carves wider arcs.
// - `turnDrag`: speed lost to turning, per unit of edge², times speed.
// - `skidDrag`: speed lost while the input is ahead of the edge (skidding),
//   times speed. A board loses much more when the input jerks about.
// - `carveGlide`: share of snow friction saved while holding a steady,
//   moderate carve. Only the board has it.
// - `brakeDecel`: m/s² from a snowplough or a heel-side slide.

export const GEAR = Object.freeze({
  skis: Object.freeze({
    id: "skis",
    name: "Skis",
    summary: "Quick edge changes and tight turns. Easier to check speed.",
    edgeLag: 0.08,
    turnRate: 1.9,
    turnDrag: 0.11,
    skidDrag: 0.06,
    carveGlide: 0,
    brakeDecel: 4.2,
  }),
  snowboard: Object.freeze({
    id: "snowboard",
    name: "Snowboard",
    summary: "Slower edge changes and wider arcs. Smooth, held carves keep their speed.",
    edgeLag: 0.3,
    turnRate: 1.35,
    turnDrag: 0.06,
    skidDrag: 0.3,
    carveGlide: 0.45,
    brakeDecel: 3.6,
  }),
});

export const GEAR_IDS = Object.freeze(Object.keys(GEAR));
export const isGear = (id) => Object.hasOwn(GEAR, id);
