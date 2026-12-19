import { Html } from "@react-three/drei";

const LABEL_LIFT = 0.12;

// Shown only for the selected landmark, so the route stays uncluttered.
export default function LandmarkLabel({ landmark, position }) {
  return (
    <Html position={[position.x, position.y + LABEL_LIFT, position.z]} center zIndexRange={[18, 8]} style={{ pointerEvents: "none" }}>
      <div className="everest-pin-label everest-pin-label--route" aria-hidden="true">
        <span className="everest-pin-label__name">{landmark.name}</span>
        <span className="everest-pin-label__elev">{landmark.elevation}</span>
      </div>
    </Html>
  );
}
