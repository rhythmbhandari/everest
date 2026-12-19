// The climb paced against the gradual-ascent guideline in acclimatisation.js
// (Wilderness Medical Society, via the CDC Yellow Book). Nights are counted
// from the first night above 3,000 m. The climb starts at Base Camp after a
// trek at the guideline pace, so its first night there is the guideline's
// night for Base Camp. Each move to a camp adds a night, and so does each
// rest. The summit is a day trip from the last camp and adds none.
//
// The guideline is general advice for preventing altitude illness. Everest
// expeditions acclimatise differently (rotations between camps, supplemental
// oxygen high on the mountain); the UI says so.

import { guidelineNights } from "./acclimatisation.js";

const sleeps = (checkpoints, index) => index < checkpoints.length - 1;

// The night of the climb spent at the current camp (on the summit, the night
// before at the last camp).
export function nightOf(state, checkpoints) {
  if (state.status === "idle") return null;
  const lastSleep = Math.min(state.reached - 1, checkpoints.length - 2);
  return guidelineNights(checkpoints[0].elevation) + lastSleep + (state.rests ?? 0);
}

// Where the climb stands against the guideline:
// - `ahead`: nights by which the current camp was reached sooner than the
//   guideline's first night there (0 when on or behind the pace).
// - `next`: the next sleeping camp and the rest nights the guideline asks
//   for before moving up to it, or null when the next step is the summit
//   or the climb is over.
export function pacing(state, checkpoints) {
  const night = nightOf(state, checkpoints);
  if (night === null) return null;

  const hereIndex = Math.min(state.reached - 1, checkpoints.length - 2);
  const ahead = Math.max(0, guidelineNights(checkpoints[hereIndex].elevation) - night);

  const nextIndex = state.reached;
  let next = null;
  if (state.status === "active" && sleeps(checkpoints, nextIndex)) {
    const camp = checkpoints[nextIndex];
    const guidelineNight = guidelineNights(camp.elevation);
    next = { camp, guidelineNight, restNights: Math.max(0, guidelineNight - (night + 1)) };
  }
  return { night, ahead, next };
}

// The climb card's buttons. When the guideline asks for rest before the next
// camp, resting is the main action and climbing stays available beside it.
export function climbActions(state, checkpoints) {
  if (state.status === "idle") return { primary: { type: "start", label: "Start the climb" }, secondary: null };
  if (state.status === "complete") return { primary: { type: "restart", label: "Restart expedition" }, secondary: null };

  const climb = { type: "advance", label: `Climb to ${checkpoints[state.reached].name}` };
  const next = pacing(state, checkpoints).next;
  if (next && next.restNights > 0) {
    return { primary: { type: "rest", label: "Rest a night" }, secondary: { type: "advance", label: "Climb anyway" } };
  }
  return { primary: climb, secondary: null };
}

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

// One line for the climb card: the night and what the guideline says next.
export function pacingLine(state, checkpoints) {
  const pace = pacing(state, checkpoints);
  if (!pace) return null;
  const parts = [`Night ${pace.night}`];
  if (pace.ahead > 0) parts.push(`${plural(pace.ahead, "night")} ahead of the guideline`);
  if (pace.next) {
    // "guideline:" once per line: an ahead count already names it.
    const lead = pace.ahead > 0 ? "" : "guideline: ";
    parts.push(
      pace.next.restNights > 0
        ? `${lead}${plural(pace.next.restNights, "more night")} here before ${pace.next.camp.name}`
        : `${lead}ready for ${pace.next.camp.name}`,
    );
  } else if (state.status === "active") {
    parts.push("summit day from here");
  }
  return parts.join(" · ");
}
