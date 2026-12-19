import { LANDMARKS } from "../discover/landmarks.js";

export default function LandmarksPanel({ focusedId, onSelect, onOverview }) {
  const focused = LANDMARKS.find((landmark) => landmark.id === focusedId);

  return (
    <details className="everest-help everest-landmarks">
      <summary>Along the route</summary>

      <ul className="everest-landmarks__list">
        {LANDMARKS.map((landmark) => (
          <li key={landmark.id}>
            <button
              type="button"
              className={`everest-landmarks__item${landmark.id === focusedId ? " is-focused" : ""}`}
              aria-pressed={landmark.id === focusedId}
              onClick={() => onSelect(landmark.id)}
            >
              <span>{landmark.name}</span>
              <span className="everest-landmarks__elev">{landmark.elevation}</span>
            </button>
          </li>
        ))}
      </ul>

      {focused && (
        <div className="everest-landmarks__detail" role="status">
          <p>{focused.fact}</p>
          <p className="everest-landmarks__meta">
            <a href={focused.source} target="_blank" rel="noreferrer">
              Source
            </a>
            <button type="button" className="everest-button everest-landmarks__back" onClick={onOverview}>
              Overview
            </button>
          </p>
        </div>
      )}
    </details>
  );
}
