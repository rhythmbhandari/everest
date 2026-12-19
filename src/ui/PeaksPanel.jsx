import { PEAKS } from "../discover/peaks.js";

export default function PeaksPanel({ focusedId, onSelect, onOverview, labelsVisible, onToggleLabels }) {
  const focused = PEAKS.find((peak) => peak.id === focusedId);

  return (
    <details className="everest-help everest-peaks">
      <summary>Peaks around Everest</summary>

      <label className="everest-peaks__toggle">
        <input type="checkbox" checked={labelsVisible} onChange={(event) => onToggleLabels(event.target.checked)} />
        Show peak labels
      </label>

      <ul className="everest-peaks__list">
        {PEAKS.map((peak) => (
          <li key={peak.id}>
            <button
              type="button"
              className={`everest-peaks__item${peak.id === focusedId ? " is-focused" : ""}`}
              aria-pressed={peak.id === focusedId}
              onClick={() => onSelect(peak.id)}
            >
              <span>{peak.name}</span>
              <span className="everest-peaks__elev">{peak.elevation.toLocaleString("en-US")} m</span>
            </button>
          </li>
        ))}
      </ul>

      {focused && (
        <div className="everest-peaks__detail" role="status">
          <p>{focused.fact}</p>
          <p className="everest-peaks__meta">
            <a href={focused.source} target="_blank" rel="noreferrer">
              Source
            </a>
            <button type="button" className="everest-button everest-peaks__back" onClick={onOverview}>
              Overview
            </button>
          </p>
        </div>
      )}
    </details>
  );
}
