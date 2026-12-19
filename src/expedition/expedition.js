// "idle" lets people explore freely. "active" climbs one checkpoint at a time
// until "complete". `focus` only moves the view and never changes progress.
// `rests` counts the extra nights spent at camps on the way (see pacing.js).

export const initialExpedition = Object.freeze({ status: "idle", reached: 0, focus: null, rests: 0 });

export function expeditionReducer(state, action, total) {
  switch (action.type) {
    case "start":
      return { status: "active", reached: 1, focus: 0, rests: 0 };
    case "advance": {
      if (state.status !== "active") return state;
      const reached = Math.min(total, state.reached + 1);
      return { ...state, status: reached === total ? "complete" : "active", reached, focus: reached - 1 };
    }
    case "rest":
      if (state.status !== "active") return state;
      return { ...state, rests: (state.rests ?? 0) + 1, focus: state.reached - 1 };
    case "focus":
      if (!Number.isInteger(action.index) || action.index < 0 || action.index >= total) return state;
      return { ...state, focus: action.index };
    case "overview":
      return { ...state, focus: null };
    case "restart":
      return initialExpedition;
    default:
      return state;
  }
}

export function checkpointState(state, index) {
  if (state.status === "idle") return "ahead";
  if (index < state.reached - 1) return "done";
  if (index === state.reached - 1) return "current";
  if (index === state.reached) return "next";
  return "ahead";
}

const formatMeters = (m) => `${m.toLocaleString("en-US")} m`;

export function statusMessage(state, checkpoints) {
  if (state.status === "idle") return "Explore the massif, or start the climb from Base Camp.";
  const at = checkpoints[state.reached - 1];
  if (state.status === "complete") {
    return `Summit reached: ${at.name}, ${formatMeters(at.elevation)}. All ${checkpoints.length} checkpoints complete.`;
  }
  const next = checkpoints[state.reached];
  return `Checkpoint ${state.reached} of ${checkpoints.length}: ${at.name}, ${formatMeters(at.elevation)}. Next: ${next.name}.`;
}
