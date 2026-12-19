import { Html } from "@react-three/drei";
import { PEAKS } from "../discover/peaks.js";

const LABEL_LIFT = 0.18;

export default function PeakMarkers({ positions, focusedId, onSelect }) {
  return (
    <group>
      {PEAKS.map((peak, index) => {
        const { x, y, z } = positions[index];
        const focused = peak.id === focusedId;
        return (
          <Html key={peak.id} position={[x, y + LABEL_LIFT, z]} center zIndexRange={[15, 5]}>
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              className={`everest-peak-label${focused ? " is-focused" : ""}`}
              onClick={() => onSelect(peak.id)}
            >
              <span className="everest-peak-label__name">{peak.name}</span>
              <span className="everest-peak-label__elev">{peak.elevation.toLocaleString("en-US")} m</span>
            </button>
          </Html>
        );
      })}
    </group>
  );
}
