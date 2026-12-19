// Course data for Everest Downhill. Courses are fictional and drawn for the
// game; none is a survey or a copy of a resort's trail map.
//
// Units are metres. `s` is distance down the fall line from the start,
// `x` is the sideways offset (positive to the rider's right when facing
// downhill). Between control points the course line and widths ease with a
// cosine, and the gradient changes linearly.
//
// - `gradient`: slope angle in degrees at each control point.
// - `line`: the piste's centre line.
// - `width`: the groomed piste's full width.
// - `gates`: `offset` is from the centre line, `width` is the opening between
//   the two poles. A gate is passed when the rider crosses its `s` between
//   the poles.
// - `obstacles`: marked hazards on or beside the piste (none on this course).

export const CEDAR_LINE = Object.freeze({
  id: "cedar-line",
  name: "Cedar Line",
  region: "Coast Mountains",
  inspiration: "the wide groomed cruisers of the Coast Mountains",
  blurb: "A wide groomed beginner run through coastal cedars, with forgiving gates. A fictional course.",
  surface: "groomed",
  length: 820,
  gradient: [
    { s: 0, deg: 9 },
    { s: 80, deg: 12 },
    { s: 260, deg: 14 },
    { s: 380, deg: 11 },
    { s: 520, deg: 13 },
    { s: 700, deg: 12 },
    { s: 820, deg: 7 },
    { s: 900, deg: 3 },
  ],
  line: [
    { s: 0, x: 0 },
    { s: 150, x: 10 },
    { s: 300, x: -12 },
    { s: 460, x: 8 },
    { s: 620, x: -8 },
    { s: 760, x: 4 },
    { s: 900, x: 0 },
  ],
  width: [
    { s: 0, w: 44 },
    { s: 300, w: 40 },
    { s: 520, w: 36 },
    { s: 760, w: 42 },
    { s: 900, w: 48 },
  ],
  gates: [
    { s: 70, offset: -5, width: 14 },
    { s: 140, offset: 6, width: 14 },
    { s: 210, offset: -6, width: 14 },
    { s: 280, offset: 6, width: 14 },
    { s: 350, offset: -6, width: 14 },
    { s: 420, offset: 6, width: 14 },
    { s: 490, offset: -6, width: 14 },
    { s: 560, offset: 6, width: 14 },
    { s: 630, offset: -6, width: 14 },
    { s: 700, offset: 5, width: 14 },
    { s: 770, offset: 0, width: 16 },
  ],
  obstacles: [],
});

export const COURSES = Object.freeze([CEDAR_LINE]);
