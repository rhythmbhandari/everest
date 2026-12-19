import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Color, ConeGeometry, CylinderGeometry, Object3D } from "three";
import { edges } from "../course/track.js";
import { seeded, surfaceY } from "./world.js";

const ROW_STEP = 7;
const FAR = 80;
const FOLIAGE = ["#2f5a47", "#2a5141", "#36634e", "#264a3c"];

// Conifers beyond the tree line, and orange markers along the piste edges.
function placeTrees(track, perSide) {
  const random = seeded(1953);
  const trees = [];
  for (let s = -50; s < track.end + 40; s += ROW_STEP) {
    const side = edges(track, s);
    for (const dir of [-1, 1]) {
      const start = (dir < 0 ? side.center - side.left : side.right - side.center) + 1.5;
      for (let k = 0; k < perSide; k++) {
        const along = s + random() * ROW_STEP;
        const out = start + Math.pow(random(), 0.8) * (FAR - start);
        const x = side.center + dir * out;
        trees.push({ s: along, x, height: 7 + random() * 7, tint: Math.floor(random() * FOLIAGE.length) });
      }
    }
  }
  return trees;
}

export default function Forest({ track, lowTier }) {
  const trees = useMemo(() => placeTrees(track, lowTier ? 3 : 5), [track, lowTier]);
  const markers = useMemo(() => {
    const out = [];
    for (let s = 20; s < track.length; s += 30) {
      const side = edges(track, s);
      out.push({ s, x: side.pisteLeft - 0.5 }, { s, x: side.pisteRight + 0.5 });
    }
    return out;
  }, [track]);

  const foliage = useRef(null);
  const trunks = useRef(null);
  const poles = useRef(null);
  const geometries = useMemo(
    () => ({
      cone: new ConeGeometry(1, 1, 7).translate(0, 0.5, 0),
      trunk: new CylinderGeometry(0.18, 0.25, 1, 5).translate(0, 0.5, 0),
      pole: new CylinderGeometry(0.05, 0.05, 1.6, 6).translate(0, 0.8, 0),
    }),
    [],
  );
  useEffect(() => () => Object.values(geometries).forEach((g) => g.dispose()), [geometries]);

  useLayoutEffect(() => {
    const dummy = new Object3D();
    const color = new Color();
    trees.forEach((tree, i) => {
      const y = surfaceY(track, tree.s, tree.x);
      dummy.position.set(tree.x, y + tree.height * 0.18, -tree.s);
      dummy.scale.set(tree.height * 0.26, tree.height * 0.85, tree.height * 0.26);
      dummy.updateMatrix();
      foliage.current.setMatrixAt(i, dummy.matrix);
      foliage.current.setColorAt(i, color.set(FOLIAGE[tree.tint]));
      dummy.position.set(tree.x, y - 0.2, -tree.s);
      dummy.scale.set(1, tree.height * 0.25, 1);
      dummy.updateMatrix();
      trunks.current.setMatrixAt(i, dummy.matrix);
    });
    foliage.current.instanceMatrix.needsUpdate = true;
    foliage.current.instanceColor.needsUpdate = true;
    trunks.current.instanceMatrix.needsUpdate = true;

    markers.forEach((m, i) => {
      dummy.position.set(m.x, surfaceY(track, m.s, m.x), -m.s);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poles.current.setMatrixAt(i, dummy.matrix);
    });
    poles.current.instanceMatrix.needsUpdate = true;
  }, [trees, markers, track]);

  return (
    <group>
      <instancedMesh ref={foliage} args={[geometries.cone, undefined, trees.length]} key={`f${trees.length}`}>
        <meshLambertMaterial />
      </instancedMesh>
      <instancedMesh ref={trunks} args={[geometries.trunk, undefined, trees.length]} key={`t${trees.length}`}>
        <meshLambertMaterial color="#4a3627" />
      </instancedMesh>
      <instancedMesh ref={poles} args={[geometries.pole, undefined, markers.length]}>
        <meshLambertMaterial color="#f07a1a" />
      </instancedMesh>
    </group>
  );
}

