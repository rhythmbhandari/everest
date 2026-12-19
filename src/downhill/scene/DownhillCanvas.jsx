import { useCallback, useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import Course from "./Course.jsx";
import Forest from "./Forest.jsx";
import Rider from "./Rider.jsx";
import Simulator from "./Simulator.jsx";
import Slope from "./Slope.jsx";

const SKY = "#a9c9e6";
const HAZE = "#d5e4f1";

export default function DownhillCanvas({
  track,
  gear,
  gpuTier,
  gateStatus,
  runRef,
  inputRef,
  hudRef,
  playing,
  active,
  reducedMotion,
  runKey,
  onEvents,
  onContextLost,
  label,
}) {
  const rootRef = useRef(null);
  const leanRef = useRef(null);
  const lowTier = gpuTier === "low";

  // R3F forces a context loss when the canvas unmounts, so the listener goes
  // first (as in the expedition's canvas).
  const contextListener = useRef(null);
  useEffect(
    () => () => {
      const listener = contextListener.current;
      listener?.canvas.removeEventListener("webglcontextlost", listener.handler);
      contextListener.current = null;
    },
    [],
  );

  const handleCreated = useCallback(
    ({ gl }) => {
      gl.domElement.setAttribute("role", "img");
      gl.domElement.setAttribute("aria-label", label);
      const handler = (event) => {
        event.preventDefault();
        console.error("[downhill] WebGL context lost");
        onContextLost();
      };
      gl.domElement.addEventListener("webglcontextlost", handler);
      contextListener.current = { canvas: gl.domElement, handler };
    },
    [label, onContextLost],
  );

  return (
    <Canvas
      className="downhill-canvas"
      dpr={lowTier ? 1 : [1, 1.75]}
      gl={{ antialias: !lowTier, powerPreference: "high-performance" }}
      camera={{ fov: 60, near: 0.1, far: 2600, position: [0, 6, 12] }}
      frameloop={playing && active ? "always" : "demand"}
      onCreated={handleCreated}
    >
      <color attach="background" args={[SKY]} />
      <fog attach="fog" args={[HAZE, 70, 900]} />
      <hemisphereLight args={["#e2edfc", "#6b7889", 1]} />
      {/* A low afternoon sun from the left side of the run shades the banks and bumps. */}
      <directionalLight position={[-150, 140, -60]} intensity={2} color="#fff1dc" />
      <Slope track={track} />
      <Forest track={track} lowTier={lowTier} />
      <Course track={track} gateStatus={gateStatus} />
      <Rider gear={gear.id} rootRef={rootRef} leanRef={leanRef} />
      <Simulator
        track={track}
        gear={gear}
        runRef={runRef}
        inputRef={inputRef}
        hudRef={hudRef}
        playing={playing}
        reducedMotion={reducedMotion}
        runKey={runKey}
        onEvents={onEvents}
        rootRef={rootRef}
        leanRef={leanRef}
      />
    </Canvas>
  );
}
