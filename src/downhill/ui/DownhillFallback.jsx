import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

const MESSAGES = {
  "no-webgl": "Everest Downhill needs WebGL 2, which this browser doesn't provide, so the game can't run here.",
  "context-lost": "The game stopped because the browser lost its graphics context. This can happen when the device is short of memory or the graphics driver restarts.",
  "render-error": "The game ran into a problem and stopped.",
};

// No WebGL, a lost context or a render error: say why, and offer the way
// back to the expedition, which has its own page without 3D.
export default function DownhillFallback({ reason, backTo, onRetry }) {
  const heading = useRef(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  return (
    <main className="downhill downhill--fallback">
      <section className="downhill-screen" aria-labelledby="downhill-fallback-title">
        <div className="downhill-screen__body">
          <p className="downhill-screen__eyebrow">Everest Downhill</p>
          <h1 id="downhill-fallback-title" ref={heading} tabIndex={-1} className="downhill-screen__title">
            The game isn&apos;t available
          </h1>
          <p className="downhill-screen__blurb">{MESSAGES[reason] ?? MESSAGES["render-error"]}</p>
          <p className="downhill-screen__blurb">The Everest expedition still works here, with or without 3D.</p>
        </div>
        <div className="downhill-screen__actions">
          <Link className="downhill-button downhill-button--primary" to={backTo}>
            Back to the expedition
          </Link>
          {reason !== "no-webgl" && (
            <button type="button" className="downhill-button" onClick={onRetry}>
              Try the game again
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
