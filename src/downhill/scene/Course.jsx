import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import { edges } from "../course/track.js";
import { surfaceY } from "./world.js";

const GATE_COLORS = ["#d8343b", "#2f6fd6"];
const PASSED = "#7fd1a8";
const MISSED = "#8a96a3";
const POLE_HEIGHT = 1.9;

function Gate({ track, gate, status }) {
  const half = gate.width / 2;
  const color = status === "passed" ? PASSED : status === "missed" ? MISSED : GATE_COLORS[gate.index % 2];
  return (
    <group>
      {[-1, 1].map((dir) => {
        const x = gate.x + dir * half;
        const y = surfaceY(track, gate.s, x);
        return (
          <group key={dir} position={[x, y, -gate.s]}>
            <mesh position={[0, POLE_HEIGHT / 2, 0]}>
              <cylinderGeometry args={[0.05, 0.05, POLE_HEIGHT, 6]} />
              <meshLambertMaterial color={color} />
            </mesh>
            {/* The panel hangs on the inside of each pole, facing uphill. */}
            <mesh position={[-dir * 0.53, POLE_HEIGHT - 0.6, 0]}>
              <planeGeometry args={[1, 1.05]} />
              <meshLambertMaterial color={color} side={2} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function bannerTexture(text, background) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 60px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 52);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

// Two posts at the piste edges, a crossbar and a banner high enough for the
// chase camera to pass under, plus a line on the snow.
const BANNER = [16, 3];
const BANNER_TOP = 9.5;

function Arch({ track, s, text, background, line }) {
  const texture = useMemo(() => bannerTexture(text, background), [text, background]);
  useEffect(() => () => texture.dispose(), [texture]);
  const side = edges(track, s);
  const width = side.pisteRight - side.pisteLeft;
  const ground = -track.drop(s);
  const top = ground + BANNER_TOP;
  return (
    <group>
      {[side.pisteLeft, side.pisteRight].map((x) => (
        <mesh key={x} position={[x, (ground + top) / 2, -s]}>
          <boxGeometry args={[0.4, top - ground + 0.5, 0.4]} />
          <meshLambertMaterial color="#26323f" />
        </mesh>
      ))}
      <mesh position={[side.center, top - 0.2, -s]}>
        <boxGeometry args={[width, 0.3, 0.3]} />
        <meshLambertMaterial color="#26323f" />
      </mesh>
      <mesh position={[side.center, top - 0.35 - BANNER[1] / 2, -s]}>
        <planeGeometry args={BANNER} />
        <meshBasicMaterial map={texture} side={2} toneMapped={false} />
      </mesh>
      {line && (
        <mesh position={[side.center, ground + 0.03, -s]} rotation={[-Math.PI / 2 - track.gradient(s), 0, 0]}>
          <planeGeometry args={[width, 0.6]} />
          <meshBasicMaterial color="#d8343b" />
        </mesh>
      )}
    </group>
  );
}

// Distant peaks around the course, low-poly and hazy in the fog.
function Backdrop({ track }) {
  const peaks = useMemo(() => {
    const out = [];
    const midZ = -track.length / 2;
    const baseY = -track.drop(track.length) - 120;
    const count = 16;
    for (let i = 0; i < count; i++) {
      // Leave the view back up the slope open; peaks sit ahead and to the sides.
      const angle = Math.PI * (0.15 + (1.7 * i) / (count - 1));
      const radius = 620 + ((i * 137) % 5) * 45;
      const height = 230 + ((i * 89) % 7) * 45;
      out.push({ x: Math.sin(angle) * radius, z: midZ - Math.cos(angle) * radius, y: baseY, height, width: height * 1.4 });
    }
    return out;
  }, [track]);

  return (
    <group>
      {peaks.map((p, i) => (
        <group key={i} position={[p.x, p.y, p.z]}>
          <mesh position={[0, p.height / 2, 0]}>
            <coneGeometry args={[p.width / 2, p.height, 6]} />
            <meshLambertMaterial color="#8696a8" flatShading />
          </mesh>
          <mesh position={[0, p.height * 0.82, 0]}>
            <coneGeometry args={[(p.width / 2) * 0.36, p.height * 0.36 + 0.5, 6]} />
            <meshLambertMaterial color="#f4f8fc" flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function Course({ track, gateStatus }) {
  return (
    <group>
      {track.gates.map((gate) => (
        <Gate key={gate.index} track={track} gate={gate} status={gateStatus[gate.index]} />
      ))}
      <Arch track={track} s={3} text="CEDAR LINE · START" background="#2f6fd6" />
      <Arch track={track} s={track.length} text="FINISH" background="#d8343b" line />
      <Backdrop track={track} />
    </group>
  );
}
