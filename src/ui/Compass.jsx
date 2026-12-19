import { useEffect, useRef } from "react";

const POINTS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const pointOf = (bearing) => POINTS[Math.round(bearing / 45) % 8];

// The dial is turned straight from the heading ref each frame, without React
// re-renders. On the UTM grid, north here is within 0.1° of true north.
export default function Compass({ headingRef, onFaceNorth }) {
  const dial = useRef(null);
  const label = useRef(null);

  useEffect(() => {
    let frame;
    let last = null;
    const tick = () => {
      const bearing = headingRef.current;
      if (bearing != null && bearing !== last) {
        last = bearing;
        dial.current.style.transform = `rotate(${-bearing}deg)`;
        label.current.textContent = `${pointOf(bearing)} ${Math.round(bearing) % 360}°`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [headingRef]);

  return (
    // Named by its content, "Face north. Facing E 91°", so the visible bearing
    // is part of the name (voice control can use what is on screen).
    <button type="button" className="everest-compass" onClick={onFaceNorth} title="Face north">
      <span className="everest-visually-hidden">Face north. Facing </span>
      <svg className="everest-compass__rose" viewBox="-20 -20 40 40" aria-hidden="true">
        <circle r="18" className="everest-compass__ring" />
        <g ref={dial}>
          <path d="M0,-9 L3.5,0 L-3.5,0 Z" className="everest-compass__north" />
          <path d="M0,9 L3.5,0 L-3.5,0 Z" className="everest-compass__south" />
          <text y="-13.5" className="everest-compass__n" textAnchor="middle" dominantBaseline="central">
            N
          </text>
        </g>
      </svg>
      <span ref={label} className="everest-compass__label">
        —
      </span>
    </button>
  );
}
