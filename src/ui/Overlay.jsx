import { useEffect, useRef, useState } from "react";
import { ATTRIBUTION } from "../expedition/route.js";
import TerrainLicenceLink from "./TerrainLicenceLink.jsx";
import AltitudeReadout from "./AltitudeReadout.jsx";
import ClimbBar from "./ClimbBar.jsx";
import DownhillLink from "./DownhillLink.jsx";
import Compass from "./Compass.jsx";
import ExpeditionPanel from "./ExpeditionPanel.jsx";
import HistoryPanel from "./HistoryPanel.jsx";
import LandmarksPanel from "./LandmarksPanel.jsx";
import PeaksPanel from "./PeaksPanel.jsx";
import ShareButton from "./ShareButton.jsx";
import SunControl from "./SunControl.jsx";
import WeatherPanel from "./WeatherPanel.jsx";
import { TABS, tabForFocus, tabForKey } from "./panelTabs.js";

// Phones held upright, where the side column becomes a dock along the bottom.
// Must match the stylesheet's phone query.
const DOCKED = "(max-width: 720px) and (orientation: portrait)";

// Phones held upright and short landscape screens. Must match the
// stylesheet's compact queries.
const COMPACT = "(max-width: 720px) and (orientation: portrait), (max-height: 520px)";

export default function Overlay({
  expedition,
  dispatch,
  altitudeRef,
  headingRef,
  onFaceNorth,
  clock,
  peaks,
  landmarks,
  onShowCheckpoint,
  onProfilePoint,
  refining,
  focus,
  weather,
  viewShiftRef,
}) {
  // Hidden panels stay mounted, so open sections and selections survive. On
  // compact screens they start hidden so the mountain is in view.
  const [panelsHidden, setPanelsHidden] = useState(() => window.matchMedia(COMPACT).matches);
  // The credit shows one line on compact screens until expanded.
  const [creditOpen, setCreditOpen] = useState(false);
  const side = useRef(null);
  const panels = useRef(null);

  // One group of panels at a time. The tab follows the selection, so the
  // details of a place picked in the scene or opened from a link are shown.
  const [tab, setTab] = useState(() => tabForFocus(focus, "route"));
  const [seenFocus, setSeenFocus] = useState(focus);
  if (focus !== seenFocus) {
    setSeenFocus(focus);
    setTab(tabForFocus(focus, tab));
  }

  // A new group starts at its top.
  useEffect(() => {
    if (panels.current) panels.current.scrollTop = 0;
  }, [tab]);

  const onTabKey = (event) => {
    const next = tabForKey(event.key, tab);
    if (!next) return;
    // Arrow keys move between tabs here instead of orbiting the camera.
    event.preventDefault();
    event.stopPropagation();
    setTab(next);
    document.getElementById(`everest-tab-${next}`)?.focus();
  };
  const credit = useRef(null);
  const header = useRef(null);

  // When the column is docked along the bottom, the scene moves so that the
  // view's centre, where the camera aims, falls midway between the title and
  // the dock: the selected place stays in the open part of the view.
  useEffect(() => {
    const element = side.current;
    if (!viewShiftRef || !element) return undefined;
    const docked = window.matchMedia(DOCKED);
    const update = () => {
      const below = window.innerHeight - element.getBoundingClientRect().top;
      const above = header.current?.getBoundingClientRect().bottom ?? 0;
      viewShiftRef.current = docked.matches ? Math.max(0, Math.round((below - above) / 2)) : 0;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    // The credit sits below the column; expanding it moves the column up.
    if (credit.current) observer.observe(credit.current);
    window.addEventListener("resize", update);
    docked.addEventListener("change", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      docked.removeEventListener("change", update);
      viewShiftRef.current = 0;
    };
  }, [viewShiftRef]);

  return (
    <div className="everest-overlay">
      <header ref={header} className="everest-overlay__header">
        <span className="everest-overlay__kana" lang="ne">सगरमाथा</span>
        <h1 className="everest-overlay__title">Everest</h1>
        <p className="everest-overlay__sub">Beyond the Clouds · South Col route</p>
      </header>

      <div className="everest-overlay__instruments">
        <AltitudeReadout altitudeRef={altitudeRef} />
        <Compass headingRef={headingRef} onFaceNorth={onFaceNorth} />
        <p className="everest-refining" role="status">
          {refining ? "Refining terrain…" : ""}
        </p>
      </div>

      <div ref={side} className="everest-overlay__side">
        <ClimbBar expedition={expedition} dispatch={dispatch} />
        <div className="everest-overlay__actions">
          <button
            type="button"
            className="everest-button everest-overlay__toggle"
            aria-expanded={!panelsHidden}
            aria-controls="everest-panels"
            onClick={() => setPanelsHidden((hidden) => !hidden)}
          >
            {panelsHidden ? "Show panels" : "Hide panels"}
          </button>
          <DownhillLink expedition={expedition} />
          <ShareButton focus={focus} />
        </div>
        <div id="everest-panels" ref={panels} className="everest-overlay__panels" hidden={panelsHidden}>
          <div className="everest-tabs" role="tablist" aria-label="Panels">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`everest-tab-${id}`}
                className="everest-tabs__tab"
                aria-selected={tab === id}
                aria-controls={`everest-tabpanel-${id}`}
                tabIndex={tab === id ? 0 : -1}
                onClick={() => setTab(id)}
                onKeyDown={onTabKey}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Hidden groups stay mounted, so open sections keep their state. */}
          <TabPanel id="route" tab={tab}>
            <ExpeditionPanel expedition={expedition} dispatch={dispatch} onProfilePoint={onProfilePoint} weather={weather} />
          </TabPanel>
          <TabPanel id="places" tab={tab}>
            {/* Route and Conditions open with their own h2; this keeps History's h3 in order. */}
            <h2 className="everest-visually-hidden">Places</h2>
            <LandmarksPanel {...landmarks} />
            <PeaksPanel {...peaks} />
            <HistoryPanel onShowCheckpoint={onShowCheckpoint} />
          </TabPanel>
          <TabPanel id="conditions" tab={tab}>
            <SunControl clock={clock} />
            <WeatherPanel weather={weather} />
          </TabPanel>
          <TabPanel id="help" tab={tab}>
            <details className="everest-help" open>
              <summary>Controls</summary>
              <ul>
                <li><strong>Drag</strong> or one-finger swipe to orbit</li>
                <li><strong>Scroll</strong> or pinch to zoom</li>
                <li><strong>Right-drag</strong> or two-finger drag to pan</li>
                <li><strong>Arrow keys</strong> orbit, <strong>+ / −</strong> zoom</li>
                <li><strong>Compass</strong> turns the view to face north</li>
                <li><strong>Tab</strong> through checkpoints, <strong>Enter</strong> to fly there</li>
              </ul>
            </details>
          </TabPanel>
        </div>
      </div>

      <footer ref={credit} className={`everest-overlay__attribution${creditOpen ? " is-open" : ""}`}>
        <p id="everest-credit" className="everest-overlay__credit">
          {ATTRIBUTION} <TerrainLicenceLink />
        </p>
        <button
          type="button"
          className="everest-overlay__credit-toggle"
          aria-expanded={creditOpen}
          aria-controls="everest-credit"
          onClick={() => setCreditOpen((open) => !open)}
        >
          {creditOpen ? "Less" : "More"}
          <span className="everest-visually-hidden"> about the terrain credit</span>
        </button>
      </footer>
    </div>
  );
}

function TabPanel({ id, tab, children }) {
  return (
    <div
      role="tabpanel"
      id={`everest-tabpanel-${id}`}
      aria-labelledby={`everest-tab-${id}`}
      className="everest-tabpanel"
      hidden={tab !== id}
    >
      {children}
    </div>
  );
}
