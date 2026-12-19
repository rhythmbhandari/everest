import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import { createRider } from "../sim/rider.js";
import { readInput } from "../sim/input.js";
import { advanceRun, gateProgress } from "../sim/run.js";
import { surfaceY } from "./world.js";

const CAMERA_BACK = 9;
const CAMERA_UP = 4.4;
const LOOK_AHEAD = 14;
const FOLLOW = 7; // 1/s, how quickly the camera closes on its target
const YAW_SHARE = 0.55; // share of the rider's heading the camera turns with
const FOV = 60;
const FOV_SPEED = 9; // extra degrees at 20 m/s

const target = new Vector3();
const look = new Vector3();

// Steps the run while playing, places the rider and the chase camera, and
// writes the readouts to `hudRef`. Runs inside <Canvas>. With reduced motion
// the camera keeps facing down the fall line (no swing with the rider's
// heading), follows without lag and keeps a fixed field of view.
export default function Simulator({ track, gear, runRef, inputRef, hudRef, playing, reducedMotion, runKey, onEvents, rootRef, leanRef }) {
  const camera = useThree((state) => state.camera);
  const carry = useRef(0);
  const shown = useRef(null);
  const yaw = useRef(0);
  const lookAt = useRef(new Vector3());

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.1);
    let run = runRef.current;

    if (playing && run) {
      const result = advanceRun(run, readInput(inputRef.current, dt), dt, carry.current, track, gear);
      runRef.current = run = result.run;
      carry.current = result.carry;
      if (result.events.length) onEvents(result.events, run);
    }

    const rider = run?.rider ?? createRider(track, { speed: 0 });
    if (run) {
      hudRef.current = {
        time: run.elapsed ?? run.time,
        speed: rider.speed,
        practice: run.practice,
        ...gateProgress(run),
      };
    }

    const y = surfaceY(track, rider.s, rider.x);
    const root = rootRef.current;
    if (root) {
      root.position.set(rider.x, y, -rider.s);
      root.rotation.set(-track.gradient(rider.s) * Math.cos(rider.heading), -rider.heading, 0, "YXZ");
    }
    if (leanRef.current) leanRef.current.rotation.z = -rider.edge * Math.min(1, rider.speed / 8) * 0.45;

    // A new run, or the menu: put the camera straight in place.
    const snap = shown.current !== runKey;
    shown.current = runKey;

    const wantedYaw = reducedMotion ? 0 : rider.heading * YAW_SHARE;
    const k = snap ? 1 : 1 - Math.exp(-dt * (reducedMotion ? 30 : FOLLOW));
    yaw.current += (wantedYaw - yaw.current) * (snap ? 1 : 1 - Math.exp(-dt * 3));

    const backS = rider.s - Math.cos(yaw.current) * CAMERA_BACK;
    const backX = rider.x - Math.sin(yaw.current) * CAMERA_BACK;
    target.set(backX, Math.max(surfaceY(track, backS, backX), y) + CAMERA_UP, -backS);
    camera.position.lerp(target, k);

    const aheadS = rider.s + Math.cos(yaw.current) * LOOK_AHEAD;
    const aheadX = rider.x + Math.sin(yaw.current) * LOOK_AHEAD;
    look.set(aheadX, surfaceY(track, aheadS, aheadX) + 0.6, -aheadS);
    lookAt.current.lerp(look, snap ? 1 : k);
    camera.lookAt(lookAt.current);

    const fov = reducedMotion ? FOV : FOV + Math.min(1, rider.speed / 20) * FOV_SPEED;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov += (fov - camera.fov) * (snap ? 1 : 1 - Math.exp(-dt * 2));
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
