import { useRef, useState } from "react";
import { CHECKPOINTS } from "../expedition/route.js";
import { checkpointState, statusMessage } from "../expedition/expedition.js";
import { climbActions, pacingLine } from "../expedition/pacing.js";
import { rovingIndex } from "./rovingKeys.js";

const STATE_TEXT = { done: "reached", current: "you are here", next: "next" };

// The climb's progress, next action and status. It sits outside the
// scrolling panels and ahead of them in the tab order, so the next step is
// always on screen and one or two Tab presses away, whatever the details
// above or below it hold.
export default function ClimbBar({ expedition, dispatch, showOverview = true, className = "" }) {
  const { reached, focus } = expedition;
  const total = CHECKPOINTS.length;
  const { primary, secondary } = climbActions(expedition, CHECKPOINTS);
  const pace = pacingLine(expedition, CHECKPOINTS);
  const current = reached > 0 ? CHECKPOINTS[reached - 1] : null;

  return (
    <section className={`everest-climb ${className}`} aria-label="Climb">
      <div className="everest-climb__head">
        <span className="everest-climb__where">
          {current ? `${current.name} · ${current.elevation.toLocaleString("en-US")} m` : "Base of the route"}
        </span>
        <span className="everest-panel__progress-text">
          {reached} / {total} checkpoints
        </span>
      </div>

      {/* Nights against the acclimatisation guideline; announced when it changes. */}
      <p className="everest-climb__pace" role="status">
        {pace}
      </p>

      <div className="everest-panel__actions everest-climb__actions">
        <button
          type="button"
          className="everest-button everest-button--primary"
          onClick={() => dispatch({ type: primary.type })}
        >
          {primary.label}
        </button>
        {secondary && (
          <button type="button" className="everest-button" onClick={() => dispatch({ type: secondary.type })}>
            {secondary.label}
          </button>
        )}
        {showOverview && focus != null && (
          <button type="button" className="everest-button everest-climb__overview" onClick={() => dispatch({ type: "overview" })}>
            Overview
          </button>
        )}
      </div>

      <CheckpointStepper expedition={expedition} dispatch={dispatch} />

      <p className="everest-panel__status everest-climb__status" role="status">
        {statusMessage(expedition, CHECKPOINTS)}
      </p>
    </section>
  );
}

// The route as a row of checkpoints: each shows its state and selects it, as
// the route list does. One tab stop; arrow, Home and End keys move along it.
// It comes after the climb action, so the action stays first in the tab order.
function CheckpointStepper({ expedition, dispatch }) {
  const { reached, focus } = expedition;
  const list = useRef(null);
  // The tab stop: the last button focused, else the selection, else where
  // the climb stands.
  const [active, setActive] = useState(null);
  const stop = active ?? focus ?? Math.max(0, reached - 1);

  const onKeyDown = (event) => {
    const index = Number(event.currentTarget.dataset.index);
    const next = rovingIndex(event.key, index, CHECKPOINTS.length);
    if (next === null) return;
    // These keys move along the stepper instead of orbiting the camera.
    event.preventDefault();
    event.stopPropagation();
    list.current?.querySelectorAll("button")[next]?.focus();
  };

  return (
    <ol
      ref={list}
      className="everest-steps"
      aria-label="Checkpoints"
      style={{ "--everest-steps-done": reached > 1 ? (reached - 1) / (CHECKPOINTS.length - 1) : 0 }}
    >
      {CHECKPOINTS.map((checkpoint, index) => {
        const state = checkpointState(expedition, index);
        const selected = focus === index;
        const name = `${checkpoint.name}, ${checkpoint.elevation.toLocaleString("en-US")} m${
          STATE_TEXT[state] ? `, ${STATE_TEXT[state]}` : ""
        }`;
        return (
          <li key={checkpoint.id} aria-current={state === "current" ? "step" : undefined}>
            <button
              type="button"
              className={`everest-steps__step everest-steps__step--${state}${selected ? " is-selected" : ""}`}
              aria-label={name}
              aria-pressed={selected}
              title={name}
              tabIndex={index === stop ? 0 : -1}
              data-index={index}
              onClick={() => dispatch({ type: "focus", index })}
              onKeyDown={onKeyDown}
              onFocus={() => setActive(index)}
            >
              <span className="everest-steps__dot" aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ol>
  );
}
