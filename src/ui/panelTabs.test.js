import test from "node:test";
import assert from "node:assert/strict";
import { TABS, tabForFocus, tabForKey } from "./panelTabs.js";

test("a peak or landmark opens Places", () => {
  assert.equal(tabForFocus("lhotse", "route"), "places");
  assert.equal(tabForFocus("hillary-step", "conditions"), "places");
});

test("a checkpoint opens Route, but Places stays open", () => {
  assert.equal(tabForFocus("c2", "conditions"), "route");
  assert.equal(tabForFocus("bc", "help"), "route");
  assert.equal(tabForFocus("sum", "places"), "places");
});

test("clearing the selection keeps the tab", () => {
  assert.equal(tabForFocus(null, "conditions"), "conditions");
});

test("arrow keys wrap and Home/End jump", () => {
  assert.equal(tabForKey("ArrowRight", "route"), "places");
  assert.equal(tabForKey("ArrowLeft", "route"), TABS[TABS.length - 1].id);
  assert.equal(tabForKey("ArrowRight", "help"), "route");
  assert.equal(tabForKey("End", "route"), "help");
  assert.equal(tabForKey("Home", "conditions"), "route");
  assert.equal(tabForKey("Enter", "route"), null);
});
