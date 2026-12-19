import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { Fog } from "three";

const FOG_NEAR = 35;
const FOG_FAR = 110;

export default function Atmosphere({ color }) {
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    scene.fog = new Fog(color, FOG_NEAR, FOG_FAR);
    return () => {
      scene.fog = null;
    };
  }, [scene, color]);

  return null;
}
