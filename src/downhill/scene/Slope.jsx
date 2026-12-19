import { useEffect, useMemo } from "react";
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, RepeatWrapping, SRGBColorSpace } from "three";
import { edges, VERGE } from "../course/track.js";
import { surfaceY } from "./world.js";

const ROW_STEP = 3;
const COL_STEP = 2.5;
const SPAN = 85; // metres either side of the centre line
const START = -60;
const PAST_END = 60;

const PISTE = new Color("#eef3f9");
const VERGE_SNOW = new Color("#d9e3ee");
const DEEP_SNOW = new Color("#c7d4e2");

function buildGeometry(track) {
  const cols = Math.round((SPAN * 2) / COL_STEP) + 1;
  const rows = Math.round((track.end + PAST_END - START) / ROW_STEP) + 1;
  const positions = new Float32Array(rows * cols * 3);
  const colors = new Float32Array(rows * cols * 3);
  const uvs = new Float32Array(rows * cols * 2);
  const color = new Color();

  for (let r = 0; r < rows; r++) {
    const s = START + r * ROW_STEP;
    const side = edges(track, s);
    for (let c = 0; c < cols; c++) {
      const x = side.center - SPAN + c * COL_STEP;
      const i = r * cols + c;
      positions.set([x, surfaceY(track, s, x), -s], i * 3);
      const beyond = Math.max(0, x - side.pisteRight, side.pisteLeft - x);
      if (beyond === 0) color.copy(PISTE);
      else color.copy(VERGE_SNOW).lerp(DEEP_SNOW, Math.min(1, beyond / (VERGE * 2)));
      colors.set([color.r, color.g, color.b], i * 3);
      uvs.set([x / 3, s / 6], i * 2);
    }
  }

  const index = [];
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = a + cols;
      const e = d + 1;
      // Counter-clockwise seen from above, so the faces point up.
      index.push(a, b, d, b, e, d);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  geometry.setAttribute("uv", new BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

// Faint lines down the fall line, like a freshly groomed piste.
function corduroy() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 8;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 64, 8);
  for (let x = 0; x < 64; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? "#e6ecf3" : "#f1f5f9";
    ctx.fillRect(x, 0, 2, 8);
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export default function Slope({ track }) {
  const geometry = useMemo(() => buildGeometry(track), [track]);
  const map = useMemo(() => corduroy(), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => map.dispose(), [map]);

  return (
    <mesh geometry={geometry}>
      <meshLambertMaterial vertexColors map={map} />
    </mesh>
  );
}
