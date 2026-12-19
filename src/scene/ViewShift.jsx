import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

const EASE = 0.15;

// Moves the rendered view up by `shiftRef.current` pixels, so the camera's
// target sits in the middle of the part of the screen the panels leave open.
// Labels and pointer picking use the same projection, so they stay aligned.
export default function ViewShift({ shiftRef, reducedMotion }) {
  const applied = useRef({ shift: 0, width: 0, height: 0 });

  useFrame(({ camera, size }) => {
    const target = shiftRef.current ?? 0;
    const last = applied.current;
    let shift = reducedMotion ? target : last.shift + (target - last.shift) * EASE;
    if (Math.abs(target - shift) < 0.5) shift = target;
    if (shift === last.shift && size.width === last.width && size.height === last.height) return;

    applied.current = { shift, width: size.width, height: size.height };
    if (shift === 0) camera.clearViewOffset();
    else camera.setViewOffset(size.width, size.height, 0, shift, size.width, size.height);
  });

  return null;
}
