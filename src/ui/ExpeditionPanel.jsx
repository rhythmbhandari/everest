import { CHECKPOINTS } from "../expedition/route.js";
import AcclimatisationNote from "./AcclimatisationNote.jsx";
import AirReadout from "./AirReadout.jsx";
import CheckpointWeather from "./CheckpointWeather.jsx";
import RouteProfile from "./RouteProfile.jsx";
import { checkpointState } from "../expedition/expedition.js";

const STATE_LABELS = { done: "Reached", current: "You are here", next: "Next" };

// The route in detail: profile, checkpoints and the selected stop. The climb's
// progress and next action live in ClimbBar, outside the scrolling panels.
export default function ExpeditionPanel({ expedition, dispatch, onProfilePoint, weather }) {
  const { reached, focus } = expedition;
  const detailIndex = focus ?? (reached > 0 ? reached - 1 : null);
  const detail = detailIndex == null ? null : CHECKPOINTS[detailIndex];

  return (
    <section className="everest-panel" aria-labelledby="everest-panel-title">
      <div className="everest-panel__head">
        <h2 id="everest-panel-title" className="everest-panel__title">South Col route</h2>
      </div>
      <RouteProfile expedition={expedition} onPointChange={onProfilePoint} />

      <ol className="everest-panel__list">
        {CHECKPOINTS.map((checkpoint, index) => {
          const state = checkpointState(expedition, index);
          const isFocused = focus === index;
          return (
            <li key={checkpoint.id} aria-current={state === "current" ? "step" : undefined}>
              <button
                type="button"
                className={`everest-panel__item${isFocused ? " is-focused" : ""}`}
                aria-pressed={isFocused}
                onClick={() => dispatch({ type: "focus", index })}
              >
                <span className={`everest-panel__dot everest-panel__dot--${state}`} aria-hidden="true" />
                <span className="everest-panel__name">
                  {checkpoint.name}
                  {checkpoint.positionSource === "derived" && (
                    <span className="everest-panel__approx" title="Approximate position derived from terrain"> ≈</span>
                  )}
                </span>
                <span className="everest-panel__elev">{checkpoint.elevation.toLocaleString("en-US")} m</span>
                {STATE_LABELS[state] && <span className="everest-panel__state">{STATE_LABELS[state]}</span>}
              </button>
            </li>
          );
        })}
      </ol>

      {detail && (
        <>
          <p className="everest-panel__detail">{detail.description}</p>
          <AirReadout elevation={detail.elevation} />
          <AcclimatisationNote index={detailIndex} />
          <CheckpointWeather weather={weather} elevation={detail.elevation} />
        </>
      )}
    </section>
  );
}
