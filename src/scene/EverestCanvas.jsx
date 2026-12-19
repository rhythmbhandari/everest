import { useCallback, useEffect, useMemo, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { LANDMARKS } from "../discover/landmarks.js";
import { PEAKS } from "../discover/peaks.js";
import { CHECKPOINTS } from "../expedition/route.js";
import { elevationToWorldY } from "../terrain/heightField.js";
import AltitudeTracker from "./AltitudeTracker.jsx";
import CameraRig from "./CameraRig.jsx";
import Lighting from "./Lighting.jsx";
import LandmarkLabel from "./LandmarkLabel.jsx";
import PeakMarkers from "./PeakMarkers.jsx";
import RouteMarkers from "./RouteMarkers.jsx";
import Terrain from "./Terrain.jsx";
import ViewShift from "./ViewShift.jsx";

const CHECKPOINT_FOCUS_DISTANCE = 4.2;
const PEAK_FOCUS_DISTANCE = 9;
const LANDMARK_FOCUS_DISTANCE = 3.5;

const CANVAS_LABEL = "3D terrain of Mount Everest and the South Col route";

export default function EverestCanvas({
  field,
  gpuTier,
  expedition,
  dispatch,
  reducedMotion,
  sun,
  placeFocus,
  peakLabels,
  routePoint,
  onSelectPlace,
  active,
  altitudeRef,
  headingRef,
  northRequest,
  onContextLost,
  viewShiftRef,
  skipIntro = false,
}) {
  const checkpointPositions = useMemo(
    () => CHECKPOINTS.map(({ lat, lon }) => field.surfaceAtGeo(lat, lon)),
    [field],
  );
  const peakPositions = useMemo(() => PEAKS.map(({ lat, lon }) => field.surfaceAtGeo(lat, lon)), [field]);
  const landmarkPositions = useMemo(() => LANDMARKS.map(({ lat, lon }) => field.surfaceAtGeo(lat, lon)), [field]);
  const landmarkIndex = LANDMARKS.findIndex((landmark) => landmark.id === placeFocus);
  const surfaceY = useCallback((x, z) => elevationToWorldY(field.elevationAtWorld(x, z)), [field]);

  const focusKey = placeFocus ?? (expedition.focus != null ? `checkpoint:${expedition.focus}` : "overview");
  const focus = useMemo(() => {
    const peakIndex = PEAKS.findIndex((peak) => peak.id === placeFocus);
    if (peakIndex !== -1) return { ...peakPositions[peakIndex], distance: PEAK_FOCUS_DISTANCE };
    if (landmarkIndex !== -1) return { ...landmarkPositions[landmarkIndex], distance: LANDMARK_FOCUS_DISTANCE };
    if (expedition.focus != null) return { ...checkpointPositions[expedition.focus], distance: CHECKPOINT_FOCUS_DISTANCE };
    return null;
  }, [placeFocus, peakPositions, landmarkIndex, landmarkPositions, expedition.focus, checkpointPositions]);

  // R3F forces a context loss itself when the canvas unmounts, so the
  // listener has to go before that happens.
  const contextListener = useRef(null);
  useEffect(
    () => () => {
      const listener = contextListener.current;
      listener?.canvas.removeEventListener("webglcontextlost", listener.handler);
      contextListener.current = null;
    },
    [],
  );

  // The description sits on the <canvas> itself. On the wrapper, role="img"
  // would make the 3D labels inside it presentational and nest controls in an
  // image. The labels are hidden from assistive technology instead: each one
  // repeats a control or text in the side panels.
  const handleCreated = useCallback(
    ({ gl }) => {
      gl.domElement.setAttribute("role", "img");
      gl.domElement.setAttribute("aria-label", CANVAS_LABEL);
      const handler = (event) => {
        event.preventDefault();
        console.error("[everest] WebGL context lost");
        onContextLost();
      };
      gl.domElement.addEventListener("webglcontextlost", handler);
      contextListener.current = { canvas: gl.domElement, handler };
    },
    [onContextLost],
  );

  const selectCheckpoint = useCallback((index) => dispatch({ type: "focus", index }), [dispatch]);
  const isHigh = gpuTier === "high";

  return (
    <Canvas
      className="everest-canvas"
      camera={{ fov: 45, near: 0.05, far: 400 }}
      gl={{ antialias: isHigh, powerPreference: "high-performance" }}
      dpr={[1, isHigh ? 1.5 : 1]}
      shadows={isHigh}
      frameloop={active ? "always" : "never"}
      onCreated={handleCreated}
    >
      <Lighting sun={sun} shadows={isHigh} />

      <Terrain field={field} segments={isHigh ? 511 : 255} shadows={isHigh} />
      <RouteMarkers
        field={field}
        positions={checkpointPositions}
        expedition={expedition}
        highlight={routePoint}
        onSelect={selectCheckpoint}
      />
      {landmarkIndex !== -1 && (
        <LandmarkLabel landmark={LANDMARKS[landmarkIndex]} position={landmarkPositions[landmarkIndex]} />
      )}
      {peakLabels && <PeakMarkers positions={peakPositions} focusedId={placeFocus} onSelect={onSelectPlace} />}
      <CameraRig
        positions={checkpointPositions}
        focus={focus}
        focusKey={focusKey}
        surfaceY={surfaceY}
        northRequest={northRequest}
        idle={expedition.status === "idle"}
        reducedMotion={reducedMotion}
        skipIntro={skipIntro}
      />
      <AltitudeTracker altitudeRef={altitudeRef} headingRef={headingRef} />
      <ViewShift shiftRef={viewShiftRef} reducedMotion={reducedMotion} />
    </Canvas>
  );
}
