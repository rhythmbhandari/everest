import { useEffect, useRef } from "react";
import { ATTRIBUTION } from "../expedition/route.js";
import TerrainLicenceLink from "./TerrainLicenceLink.jsx";
import ClimbBar from "./ClimbBar.jsx";
import DownhillLink from "./DownhillLink.jsx";
import ExpeditionPanel from "./ExpeditionPanel.jsx";
import HistoryPanel from "./HistoryPanel.jsx";
import ShareButton from "./ShareButton.jsx";
import WeatherPanel from "./WeatherPanel.jsx";
import "./ExpeditionFallback.scss";

const MESSAGES = {
  "no-webgl": "Your browser doesn't support WebGL 2, so the 3D terrain isn't available.",
  terrain: "The terrain data couldn't be loaded.",
  "context-lost": "The 3D view stopped because the graphics context was lost.",
  "render-error": "The 3D view ran into a problem.",
};

export default function ExpeditionFallback({ reason, expedition, dispatch, focus, weather }) {
  const message = MESSAGES[reason] ?? MESSAGES["render-error"];
  const page = useRef(null);

  // The climb bar is docked over the page bottom and its height changes with
  // the status text and the width, so the page keeps room for it below the
  // last content.
  useEffect(() => {
    const main = page.current;
    const bar = main?.querySelector(".everest-climb--docked");
    if (!bar || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(() => main.style.setProperty("--climb-height", `${bar.offsetHeight}px`));
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  return (
    <main ref={page} className="everest-fallback" aria-labelledby="everest-fallback-title">
      <header className="everest-fallback__header">
        <span className="everest-fallback__kana" lang="ne">सगरमाथा</span>
        <h1 id="everest-fallback-title" className="everest-fallback__title">Everest</h1>
        <p className="everest-fallback__sub">Beyond the Clouds · 8,849 m · 27.99°N 86.93°E</p>
        <p className="everest-fallback__notice" role="status">
          {message} The expedition still works below.
        </p>
      </header>
      {/* Docked to the bottom of the screen, and early in the tab order. */}
      <ClimbBar expedition={expedition} dispatch={dispatch} showOverview={false} className="everest-climb--docked" />
      <div className="everest-fallback__actions">
        {reason !== "no-webgl" && (
          <button type="button" className="everest-button" onClick={() => window.location.reload()}>
            Try the 3D view again
          </button>
        )}
        <DownhillLink expedition={expedition} />
        <ShareButton focus={focus} />
      </div>
      <div className="everest-fallback__body">
        <ExpeditionPanel expedition={expedition} dispatch={dispatch} weather={weather} />
        <div className="everest-fallback__column">
          <WeatherPanel weather={weather} defaultOpen />
          <HistoryPanel defaultOpen />
        </div>
      </div>
      <p className="everest-fallback__attribution">
        {ATTRIBUTION} <TerrainLicenceLink />
      </p>
    </main>
  );
}
