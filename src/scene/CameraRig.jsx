import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Spherical, Vector3 } from "three";
import { findViewpoint } from "./viewpoint.js";

const MIN_DISTANCE = 1;
const MAX_DISTANCE = 80;
const MIN_POLAR = 0.12;
const MAX_POLAR = Math.PI / 2.15;
const OVERVIEW_OFFSET = new Vector3(-9, 9.5, 11);
const FOCUS_ELEVATION = 0.62;
const FLY_RATE = 3.2;
const INTRO_OFFSET = new Vector3(-30, 38, 48);
const INTRO_RATE = 1.1;
const ARRIVED = 0.01;
const GROUND_CLEARANCE = 0.12;

const KEY_ROTATE = 0.12;
const KEY_TILT = 0.08;
const KEY_ZOOM = 0.85;

function isEditable(element) {
  return element?.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(element?.tagName);
}

function applyKey(key, spherical) {
  switch (key) {
    case "ArrowLeft":
      spherical.theta -= KEY_ROTATE;
      return true;
    case "ArrowRight":
      spherical.theta += KEY_ROTATE;
      return true;
    case "ArrowUp":
      spherical.phi = Math.max(MIN_POLAR, spherical.phi - KEY_TILT);
      return true;
    case "ArrowDown":
      spherical.phi = Math.min(MAX_POLAR, spherical.phi + KEY_TILT);
      return true;
    case "+":
    case "=":
      spherical.radius = Math.max(MIN_DISTANCE, spherical.radius * KEY_ZOOM);
      return true;
    case "-":
    case "_":
      spherical.radius = Math.min(MAX_DISTANCE, spherical.radius / KEY_ZOOM);
      return true;
    default:
      return false;
  }
}

// `focus` is a surface point and viewing distance, or null for the overview.
// `surfaceY(x, z)` gives the terrain height so the camera never ends up behind
// a ridge.
// Each change of `northRequest` turns the view to face north, keeping the
// target, distance and tilt.
// `focusKey` names the selection. Flights start only when it changes, not when
// the height field is refined and positions move by a few metres.
export default function CameraRig({ positions, focus, focusKey, surfaceY, northRequest, idle, reducedMotion, skipIntro }) {
  const camera = useThree((state) => state.camera);
  const controls = useRef(null);
  const flight = useRef(null);
  const framed = useRef(false);
  const [interacted, setInteracted] = useState(false);

  const targets = useMemo(() => positions.map(({ x, y, z }) => new Vector3(x, y, z)), [positions]);
  const overview = useMemo(() => {
    const target = targets.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(targets.length);
    return { target, position: target.clone().add(OVERVIEW_OFFSET) };
  }, [targets]);

  const latest = useRef(null);
  latest.current = { focus, overview, surfaceY };

  useEffect(() => {
    const orbit = controls.current;
    if (!orbit) return;
    const { focus, overview, surfaceY } = latest.current;

    let destination;
    if (focus == null) {
      destination = { target: overview.target.clone(), position: overview.position.clone() };
    } else {
      // Approach from the current heading so the move stays easy to follow.
      const heading = camera.position.clone().sub(orbit.target).setY(0);
      if (heading.lengthSq() < 1e-6) heading.set(-1, 0, 1);
      const target = new Vector3(focus.x, focus.y, focus.z);
      const position = findViewpoint({
        surfaceY,
        target,
        distance: focus.distance,
        heading: Math.atan2(heading.x, heading.z),
        elevation: FOCUS_ELEVATION,
      });
      destination = { target, position: new Vector3(position.x, position.y, position.z) };
    }

    if (!framed.current) {
      framed.current = true;
      orbit.target.copy(destination.target);
      if (reducedMotion || focus != null || skipIntro) {
        flight.current = null;
        camera.position.copy(destination.position);
      } else {
        // Open with a slow descent from high above the range.
        camera.position.copy(destination.target).add(INTRO_OFFSET);
        flight.current = { ...destination, rate: INTRO_RATE };
      }
      orbit.update();
    } else if (reducedMotion) {
      flight.current = null;
      orbit.target.copy(destination.target);
      camera.position.copy(destination.position);
      orbit.update();
    } else {
      flight.current = { ...destination, rate: FLY_RATE };
    }
  }, [focusKey, reducedMotion, camera, skipIntro]);

  useFrame((_, delta) => {
    const orbit = controls.current;
    if (!orbit) return;

    const destination = flight.current;
    if (destination?.turnTo != null) {
      // Swing around the target along the orbit, the short way round.
      const offset = new Spherical().setFromVector3(camera.position.clone().sub(orbit.target));
      const remaining = Math.atan2(Math.sin(destination.turnTo - offset.theta), Math.cos(destination.turnTo - offset.theta));
      const k = 1 - Math.exp(-Math.min(delta, 0.1) * destination.rate);
      offset.theta += Math.abs(remaining) < 1e-3 ? remaining : remaining * k;
      camera.position.copy(orbit.target).add(new Vector3().setFromSpherical(offset));
      orbit.update();
      if (Math.abs(remaining) < 1e-3) flight.current = null;
    } else if (destination) {
      const k = 1 - Math.exp(-Math.min(delta, 0.1) * destination.rate);
      orbit.target.lerp(destination.target, k);
      camera.position.lerp(destination.position, k);
      orbit.update();

      if (camera.position.distanceTo(destination.position) < ARRIVED && orbit.target.distanceTo(destination.target) < ARRIVED) {
        flight.current = null;
      }
    }

    // Flights, orbiting and zooming never take the camera into a ridge.
    const floor = surfaceY(camera.position.x, camera.position.z) + GROUND_CLEARANCE;
    if (camera.position.y < floor) {
      camera.position.y = floor;
      orbit.update();
    }
  });

  const handledNorth = useRef(northRequest);
  useEffect(() => {
    const orbit = controls.current;
    if (!orbit || northRequest === handledNorth.current) return;
    handledNorth.current = northRequest;
    setInteracted(true);
    if (reducedMotion) {
      flight.current = null;
      const offset = new Spherical().setFromVector3(camera.position.clone().sub(orbit.target));
      offset.theta = 0; // camera due south of the target, looking north
      camera.position.copy(orbit.target).add(new Vector3().setFromSpherical(offset));
      orbit.update();
    } else {
      flight.current = { turnTo: 0, rate: FLY_RATE };
    }
  }, [northRequest, reducedMotion, camera]);

  useEffect(() => {
    const onKeyDown = (event) => {
      const orbit = controls.current;
      if (!orbit || event.altKey || event.ctrlKey || event.metaKey || isEditable(event.target)) return;

      const spherical = new Spherical().setFromVector3(camera.position.clone().sub(orbit.target));
      if (!applyKey(event.key, spherical)) return;

      event.preventDefault();
      flight.current = null;
      setInteracted(true);
      camera.position.copy(orbit.target).add(new Vector3().setFromSpherical(spherical));
      orbit.update();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [camera]);

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      maxPolarAngle={MAX_POLAR}
      enableDamping
      dampingFactor={0.08}
      autoRotate={idle && !interacted && !reducedMotion}
      autoRotateSpeed={0.25}
      zoomSpeed={0.8}
      panSpeed={0.6}
      onStart={() => {
        flight.current = null;
        setInteracted(true);
      }}
    />
  );
}
