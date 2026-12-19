import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector3 } from "three";
import { worldYToElevation } from "../terrain/heightField.js";

// Writes to refs rather than state so the overlay can sample them at its own
// rate instead of re-rendering every frame. `headingRef` gets the compass
// bearing of the view in degrees (x is east, -z is north).
export default function AltitudeTracker({ altitudeRef, headingRef }) {
  const direction = useMemo(() => new Vector3(), []);
  useFrame(({ camera }) => {
    altitudeRef.current = Math.round(worldYToElevation(camera.position.y));
    camera.getWorldDirection(direction);
    const bearing = (Math.atan2(direction.x, -direction.z) * 180) / Math.PI;
    headingRef.current = (bearing + 360) % 360;
  });
  return null;
}
