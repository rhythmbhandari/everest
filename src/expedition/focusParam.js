import { LANDMARKS } from "../discover/landmarks.js";
import { PEAKS } from "../discover/peaks.js";
import { CHECKPOINTS } from "./route.js";

// `?focus=<id>` opens the page at a checkpoint, peak or landmark, and the
// address follows the selection so a view can be shared.
export const FOCUS_PARAM = "focus";

const PLACE_IDS = new Set([...PEAKS, ...LANDMARKS].map((place) => place.id));

export function parseFocus(value) {
  if (!value) return null;
  const index = CHECKPOINTS.findIndex((checkpoint) => checkpoint.id === value);
  if (index !== -1) return { checkpoint: index };
  if (PLACE_IDS.has(value)) return { place: value };
  return null;
}

export function focusValue(checkpointFocus, placeFocus) {
  if (placeFocus) return placeFocus;
  if (checkpointFocus != null) return CHECKPOINTS[checkpointFocus].id;
  return null;
}

const NAMES = new Map([...CHECKPOINTS, ...PEAKS, ...LANDMARKS].map((item) => [item.id, item.name]));

export function focusName(value) {
  return NAMES.get(value) ?? null;
}

// The canonical address for a view: the app's entry page (`base`, see
// src/base.js), with only the focus parameter, so shared links skip any
// redirect and drop stray queries.
export function shareUrl(origin, value, base = "/") {
  const url = new URL(base, origin);
  if (value) url.searchParams.set(FOCUS_PARAM, value);
  return url.href;
}
