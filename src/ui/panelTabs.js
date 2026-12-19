import { CHECKPOINTS } from "../expedition/route.js";
import { rovingIndex } from "./rovingKeys.js";

// The 3D view's panels, grouped so a phone sheet or a short column shows one
// group at a time.
export const TABS = [
  { id: "route", label: "Route" },
  { id: "places", label: "Places" },
  { id: "conditions", label: "Conditions" },
  { id: "help", label: "Help" },
];

const CHECKPOINT_IDS = new Set(CHECKPOINTS.map((checkpoint) => checkpoint.id));

// The tab to show after the selection becomes `focus` (a checkpoint, peak or
// landmark id, or null). A peak or landmark has its details under Places. A
// checkpoint has them under Route, except that Places stays open, so that a
// history entry's "Show on map" doesn't take the reader away from it.
export function tabForFocus(focus, current) {
  if (focus == null) return current;
  if (CHECKPOINT_IDS.has(focus)) return current === "places" ? current : "route";
  return "places";
}

// Arrow, Home and End keys between tabs, wrapping at the ends.
export function tabForKey(key, current) {
  const index = rovingIndex(key, TABS.findIndex((tab) => tab.id === current), TABS.length);
  return index === null ? null : TABS[index].id;
}
