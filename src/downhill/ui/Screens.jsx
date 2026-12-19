import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { GEAR, GEAR_IDS } from "../sim/gear.js";
import { MISSED_GATE_PENALTY } from "../sim/run.js";
import { formatTime, plural } from "./format.js";

// Focus the screen's main action when it opens.
function useFocusOnMount() {
  const ref = useRef(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return ref;
}

// `Heading` follows the screen's own heading level.
export function HowToRide({ touch, Heading = "h3" }) {
  return (
    <div className="downhill-howto">
      <Heading className="downhill-howto__title">How to ride</Heading>
      <ul className="downhill-howto__list">
        {touch ? (
          <>
            <li>Slide a thumb along the steering pad, bottom left. Hold Brake, bottom right. Both work at once.</li>
            <li>Pause and Retry are at the top of the screen.</li>
          </>
        ) : (
          <>
            <li>
              <kbd>←</kbd> <kbd>→</kbd> or <kbd>A</kbd> <kbd>D</kbd> steer. <kbd>↓</kbd>, <kbd>S</kbd> or <kbd>Space</kbd>{" "}
              brakes.
            </li>
            <li>
              <kbd>P</kbd> or <kbd>Esc</kbd> pauses, <kbd>R</kbd> starts again.
            </li>
          </>
        )}
        <li>Turning fully across the slope slows you to a stop. Steer back downhill to get going.</li>
        <li>Ride between the poles of each gate. A missed gate adds {MISSED_GATE_PENALTY} s, and you can still finish.</li>
        <li>Skis switch edges fast for tight turns. The board turns wider and keeps its speed when you hold a smooth carve.</li>
      </ul>
    </div>
  );
}

function BackLink({ to }) {
  return (
    <Link className="downhill-button downhill-button--quiet" to={to}>
      Back to the expedition
    </Link>
  );
}

function GradeLine({ grade }) {
  const f = grade.factors;
  return (
    <p className="downhill-grade">
      <span className={`downhill-grade__badge downhill-grade__badge--${grade.symbol}`} aria-hidden="true" />
      <strong>{grade.label}</strong>
      <span className="downhill-grade__facts">
        {" "}
        · steepest {f.steepness.value}° · {f.width.value} m wide · gates {f.turnSpacing.value} m apart · {f.surface.value} ·{" "}
        {f.obstacles.value === 0 ? "no obstacles" : `${f.obstacles.value} obstacles/km`}
      </span>
    </p>
  );
}

export function StartScreen({ course, grade, gearId, onGear, practice, onPractice, bests, onRide, backTo, touch }) {
  const ride = useFocusOnMount();
  return (
    <section className="downhill-screen downhill-screen--start" aria-labelledby="downhill-start-title">
      <div className="downhill-screen__body">
        <p className="downhill-screen__eyebrow">Everest Downhill</p>
        <h1 id="downhill-start-title" className="downhill-screen__title">
          {course.name}
        </h1>
        <GradeLine grade={grade} />
        <p className="downhill-screen__blurb">{course.blurb}</p>

        <fieldset className="downhill-choice">
          <legend>Gear</legend>
          <div className="downhill-choice__options">
            {GEAR_IDS.map((id) => (
              <label key={id} className="downhill-option">
                <input type="radio" name="downhill-gear" value={id} checked={gearId === id} onChange={() => onGear(id)} />
                <span className="downhill-option__name">{GEAR[id].name}</span>
                <span className="downhill-option__best">
                  {bests[id] != null ? `Best ${formatTime(bests[id])}` : "No best time yet"}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="downhill-choice">
          <legend>Run</legend>
          <div className="downhill-choice__options">
            <label className="downhill-option">
              <input type="radio" name="downhill-mode" checked={!practice} onChange={() => onPractice(false)} />
              <span className="downhill-option__name">Timed</span>
              <span className="downhill-option__best">Best time saved per gear</span>
            </label>
            <label className="downhill-option">
              <input type="radio" name="downhill-mode" checked={practice} onChange={() => onPractice(true)} />
              <span className="downhill-option__name">Practice</span>
              <span className="downhill-option__best">No clock</span>
            </label>
          </div>
        </fieldset>

        <HowToRide touch={touch} Heading="h2" />
      </div>
      <div className="downhill-screen__actions">
        <button ref={ride} type="button" className="downhill-button downhill-button--primary" onClick={onRide}>
          Ride {practice ? "(practice)" : ""}
        </button>
        <BackLink to={backTo} />
      </div>
    </section>
  );
}

export function PauseScreen({ onResume, onRetry, onMenu, backTo, touch }) {
  const resume = useFocusOnMount();
  return (
    <section className="downhill-screen" aria-labelledby="downhill-pause-title">
      <div className="downhill-screen__body">
        <h2 id="downhill-pause-title" className="downhill-screen__title">
          Paused
        </h2>
        <HowToRide touch={touch} />
      </div>
      <div className="downhill-screen__actions">
        <button ref={resume} type="button" className="downhill-button downhill-button--primary" onClick={onResume}>
          Resume
        </button>
        <button type="button" className="downhill-button" onClick={onRetry}>
          Retry
        </button>
        <button type="button" className="downhill-button downhill-button--quiet" onClick={onMenu}>
          Change gear
        </button>
        <BackLink to={backTo} />
      </div>
    </section>
  );
}

export function FinishScreen({ result, gearName, best, improved, onRetry, onMenu, backTo }) {
  const retry = useFocusOnMount();
  const gates = `${result.passed} of ${result.total} gates`;
  return (
    <section className="downhill-screen" aria-labelledby="downhill-finish-title">
      <div className="downhill-screen__body">
        <h2 id="downhill-finish-title" className="downhill-screen__title">
          {result.practice ? "Practice run complete" : "Finished"}
        </h2>
        {result.practice ? (
          <p className="downhill-result__line">
            {gates}
            {result.missed > 0 ? `, ${plural(result.missed, "gate")} missed` : ", all clean"}. Practice runs have no clock.
          </p>
        ) : (
          <dl className="downhill-result">
            <div>
              <dt>Time</dt>
              <dd className="downhill-result__time">{formatTime(result.time)}</dd>
            </div>
            <div>
              <dt>Gates</dt>
              <dd>
                {gates}
                {result.missed > 0
                  ? `: ${formatTime(result.elapsed)} + ${result.penalty} s for ${plural(result.missed, "missed gate")}`
                  : ", all clean"}
              </dd>
            </div>
            <div>
              <dt>{gearName} best</dt>
              <dd>{improved ? `New best: ${formatTime(best)}` : formatTime(best)}</dd>
            </div>
          </dl>
        )}
      </div>
      <div className="downhill-screen__actions">
        <button ref={retry} type="button" className="downhill-button downhill-button--primary" onClick={onRetry}>
          Retry
        </button>
        <button type="button" className="downhill-button" onClick={onMenu}>
          Change gear
        </button>
        <BackLink to={backTo} />
      </div>
    </section>
  );
}
