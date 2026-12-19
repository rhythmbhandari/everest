import { useEffect, useMemo, useState } from "react";
import { Html, Line } from "@react-three/drei";
import { CHECKPOINTS, ROUTE_LINE } from "../expedition/route.js";
import { checkpointState } from "../expedition/expedition.js";
import { ROUTE_PROFILE } from "../expedition/profile.js";

const STATE_COLORS = {
  done: "#7fd1a8",
  current: "#ffb347",
  next: "#ffffff",
  ahead: "#8fc3e6",
};

const PIN_HEIGHT = 0.35;
const MARKER_HEIGHT = 0.3;
const MARKER_COLOR = "#ffcf7a";
const ROUTE_LIFT = 0.03;
const ROUTE_SUBDIVISIONS = 4;

function drapeRoute(field) {
  const points = [];
  ROUTE_LINE.forEach(([lat, lon], k) => {
    const [nextLat, nextLon] = ROUTE_LINE[k + 1] ?? [lat, lon];
    const steps = k === ROUTE_LINE.length - 1 ? 1 : ROUTE_SUBDIVISIONS;
    for (let s = 0; s < steps; s++) {
      const t = s / ROUTE_SUBDIVISIONS;
      const p = field.surfaceAtGeo(lat + (nextLat - lat) * t, lon + (nextLon - lon) * t);
      points.push([p.x, p.y + ROUTE_LIFT, p.z]);
    }
  });
  return points;
}

function Pin({ checkpoint, position, state, focused, labelled, onSelect }) {
  const [hovered, setHovered] = useState(false);
  const color = STATE_COLORS[state];

  useEffect(() => {
    if (!hovered) return undefined;
    document.body.style.cursor = "pointer";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  return (
    <group position={[position.x, position.y, position.z]}>
      <mesh position={[0, PIN_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[0.008, 0.008, PIN_HEIGHT, 6]} />
        <meshBasicMaterial color={color} transparent opacity={0.7} />
      </mesh>
      <mesh
        position={[0, PIN_HEIGHT, 0]}
        onClick={(event) => {
          event.stopPropagation();
          onSelect();
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[focused ? 0.07 : 0.05, 16, 12]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      {(hovered || focused || labelled) && (
        <Html position={[0, PIN_HEIGHT + 0.12, 0]} center zIndexRange={[20, 10]} style={{ pointerEvents: "none" }}>
          <div className="everest-pin-label" aria-hidden="true">
            <span className="everest-pin-label__name">{checkpoint.name}</span>
            <span className="everest-pin-label__elev">{checkpoint.elevation.toLocaleString("en-US")} m</span>
          </div>
        </Html>
      )}
    </group>
  );
}

// `highlight` is a ROUTE_LINE index picked on the elevation profile.
export default function RouteMarkers({ field, positions, expedition, highlight, onSelect }) {
  const routePoints = useMemo(() => drapeRoute(field), [field]);
  const marker = useMemo(() => {
    if (highlight == null) return null;
    const [lat, lon] = ROUTE_LINE[highlight];
    return field.surfaceAtGeo(lat, lon);
  }, [field, highlight]);
  const overview = expedition.focus == null;

  return (
    <group>
      <Line points={routePoints} color="#ffcf7a" lineWidth={2} transparent opacity={0.85} />
      {CHECKPOINTS.map((checkpoint, index) => (
        <Pin
          key={checkpoint.id}
          checkpoint={checkpoint}
          position={positions[index]}
          state={checkpointState(expedition, index)}
          focused={expedition.focus === index}
          labelled={overview && index === CHECKPOINTS.length - 1}
          onSelect={() => onSelect(index)}
        />
      ))}
      {marker && (
        <group position={[marker.x, marker.y, marker.z]}>
          <mesh position={[0, MARKER_HEIGHT / 2, 0]}>
            <cylinderGeometry args={[0.008, 0.008, MARKER_HEIGHT, 6]} />
            <meshBasicMaterial color={MARKER_COLOR} />
          </mesh>
          <mesh position={[0, MARKER_HEIGHT, 0]}>
            <octahedronGeometry args={[0.07]} />
            <meshBasicMaterial color={MARKER_COLOR} toneMapped={false} />
          </mesh>
          <Html position={[0, MARKER_HEIGHT + 0.12, 0]} center zIndexRange={[20, 10]} style={{ pointerEvents: "none" }}>
            <div className="everest-pin-label everest-pin-label--route" aria-hidden="true">
              <span className="everest-pin-label__name">{ROUTE_PROFILE.points[highlight].distance.toFixed(1)} km</span>
              <span className="everest-pin-label__elev">
                {ROUTE_PROFILE.points[highlight].elevation.toLocaleString("en-US")} m
              </span>
            </div>
          </Html>
        </group>
      )}
    </group>
  );
}
