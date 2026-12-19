import { useState } from "react";
import { HERITAGE, HISTORY } from "../discover/history.js";

function Entry({ label, title, text, source, open, onToggle, onShow }) {
  return (
    <li className={`everest-history__entry${open ? " is-open" : ""}`}>
      <button type="button" className="everest-history__toggle" aria-expanded={open} onClick={onToggle}>
        {label && <span className="everest-history__year">{label}</span>}
        <span>{title}</span>
      </button>
      {open && (
        <div className="everest-history__body">
          <p>{text}</p>
          <p className="everest-history__meta">
            <a href={source} target="_blank" rel="noreferrer">
              Source
            </a>
            {onShow && (
              <button type="button" className="everest-button everest-history__show" onClick={onShow}>
                Show on map
              </button>
            )}
          </p>
        </div>
      )}
    </li>
  );
}

// `onShowCheckpoint` is omitted where there is no map, as in the fallback.
export default function HistoryPanel({ onShowCheckpoint, defaultOpen = false }) {
  const [openId, setOpenId] = useState(null);
  const toggle = (id) => setOpenId((current) => (current === id ? null : id));

  return (
    <details className="everest-help everest-history" open={defaultOpen}>
      <summary>History and heritage</summary>

      <ol className="everest-history__list" aria-label="Timeline">
        {HISTORY.map((entry) => (
          <Entry
            key={entry.id}
            label={entry.year}
            title={entry.title}
            text={entry.text}
            source={entry.source}
            open={openId === entry.id}
            onToggle={() => toggle(entry.id)}
            onShow={entry.place && onShowCheckpoint ? () => onShowCheckpoint(entry.place.checkpoint) : null}
          />
        ))}
      </ol>

      <h3 className="everest-history__heading">People and names</h3>
      <ul className="everest-history__list">
        {HERITAGE.map((entry) => (
          <Entry
            key={entry.id}
            title={entry.title}
            text={entry.text}
            source={entry.source}
            open={openId === entry.id}
            onToggle={() => toggle(entry.id)}
          />
        ))}
      </ul>
    </details>
  );
}
