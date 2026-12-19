import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { skyLook } from "../lighting/sky.js";
import { sunDirection } from "../lighting/sun.js";
import Atmosphere from "./Atmosphere.jsx";

const SUN_DISTANCE = 100;
const GROUND_COLOR = "#3a3226";
// The orthographic shadow camera covers the whole DEM (half-diagonal ~60 km);
// 2048² gives ~60 m texels, enough for ridge-scale shadows.
const SHADOW_EXTENT = 62;
const SHADOW_MAP_SIZE = 2048;

export default function Lighting({ sun, shadows }) {
  const gl = useThree((state) => state.gl);
  const look = useMemo(() => skyLook(sun.elevation), [sun.elevation]);
  const position = useMemo(() => {
    const d = sunDirection(sun);
    return [d.x * SUN_DISTANCE, d.y * SUN_DISTANCE, d.z * SUN_DISTANCE];
  }, [sun]);

  // Terrain is static, so the shadow map only needs redrawing when the sun moves.
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
  }, [gl, position, shadows]);

  return (
    <>
      <color attach="background" args={[look.sky]} />
      <hemisphereLight color={look.ambientColor} groundColor={GROUND_COLOR} intensity={look.ambientIntensity} />
      <directionalLight
        position={position}
        intensity={look.sunIntensity}
        color={look.sunColor}
        castShadow={shadows}
        shadow-mapSize={[SHADOW_MAP_SIZE, SHADOW_MAP_SIZE]}
        shadow-camera-left={-SHADOW_EXTENT}
        shadow-camera-right={SHADOW_EXTENT}
        shadow-camera-top={SHADOW_EXTENT}
        shadow-camera-bottom={-SHADOW_EXTENT}
        shadow-camera-near={1}
        shadow-camera-far={SUN_DISTANCE + SHADOW_EXTENT + 20}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
      />
      <directionalLight position={[30, 15, 40]} intensity={look.fillIntensity} color="#8fb4d9" />
      <directionalLight position={[-25, 60, 15]} intensity={look.nightIntensity} color="#9db8e0" />
      <Atmosphere color={look.sky} />
    </>
  );
}
