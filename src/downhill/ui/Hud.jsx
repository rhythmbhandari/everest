import { useEffect, useState } from "react";
import { formatTime, kmh } from "./format.js";

const REFRESH_MS = 100;

// Time, gate progress and speed while riding, read from the simulator's ref
// ten times a second; then Pause and Retry. The readouts are not live
// regions: a missed gate and the finish are announced separately.
export default function Hud({ hudRef, onPause, onRetry }) {
  const [hud, setHud] = useState(hudRef.current);

  useEffect(() => {
    const id = setInterval(() => setHud(hudRef.current), REFRESH_MS);
    return () => clearInterval(id);
  }, [hudRef]);

  return (
    <div className="downhill-hud">
      <dl className="downhill-hud__readouts">
        <div className="downhill-hud__item">
          <dt>Time</dt>
          <dd>{hud?.practice ? "Practice" : formatTime(hud?.time ?? 0)}</dd>
        </div>
        <div className="downhill-hud__item">
          <dt>Gates</dt>
          <dd>
            {hud?.judged ?? 0}/{hud?.total ?? 0}
            {hud?.missed > 0 && <span className="downhill-hud__missed"> · {hud.missed} missed</span>}
          </dd>
        </div>
        <div className="downhill-hud__item">
          <dt>Speed</dt>
          <dd>{kmh(hud?.speed ?? 0)} km/h</dd>
        </div>
      </dl>
      <div className="downhill-hud__buttons">
        <button type="button" className="downhill-button downhill-hud__button" onClick={onPause} aria-keyshortcuts="P Escape">
          <span aria-hidden="true">❚❚</span>
          <span className="downhill-hud__label">Pause</span>
        </button>
        <button type="button" className="downhill-button downhill-hud__button" onClick={onRetry} aria-keyshortcuts="R">
          <span aria-hidden="true">↻</span>
          <span className="downhill-hud__label">Retry</span>
        </button>
      </div>
    </div>
  );
}
