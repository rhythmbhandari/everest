import { useReducer } from "react";
import { CHECKPOINTS } from "../expedition/route.js";
import { expeditionReducer, initialExpedition } from "../expedition/expedition.js";

const reducer = (state, action) => expeditionReducer(state, action, CHECKPOINTS.length);

// `initialFocus` opens the view at a checkpoint without starting the climb.
// `restored` is a climb kept across a visit to Downhill (see handoff.js).
export function useExpedition(initialFocus = null, restored = null) {
  return useReducer(reducer, { initialFocus, restored }, ({ initialFocus: focus, restored: climb }) => ({
    ...initialExpedition,
    ...climb,
    focus,
  }));
}
