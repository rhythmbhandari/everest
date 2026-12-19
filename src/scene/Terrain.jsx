import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import {
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  ObjectSpaceNormalMap,
  RGBAFormat,
  SRGBColorSpace,
} from "three";
import { CHECKPOINTS } from "../expedition/route.js";
import { TERRAIN_WIDTH, TERRAIN_DEPTH } from "../terrain/constants.js";
import { elevationToWorldY, geoToWorldXZ } from "../terrain/heightField.js";
import { surfaceColor } from "../terrain/surfaceMaps.js";
import { useSurfaceMaps } from "../hooks/useSurfaceMaps.js";

const ROUTE_MARGIN_KM = 4;
const ROUTE_VERTEX_SHARE = 0.6;

// Grid coordinates along one axis with `share` of the vertices inside
// [innerMin, innerMax]. The route covers a small part of the DEM, so this
// spends detail there while keeping a single seamless mesh.
function stretchedAxis(min, max, innerMin, innerMax, segments, share) {
  const lo = Math.max(min, innerMin);
  const hi = Math.min(max, innerMax);
  const innerDensity = share / (hi - lo);
  const outerDensity = (1 - share) / (max - min - (hi - lo));
  const loT = (lo - min) * outerDensity;
  const hiT = loT + (hi - lo) * innerDensity;

  const coords = new Float32Array(segments + 1);
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    if (t <= loT) coords[i] = min + t / outerDensity;
    else if (t <= hiT) coords[i] = lo + (t - loT) / innerDensity;
    else coords[i] = hi + (t - hiT) / outerDensity;
  }
  coords[segments] = max;
  return coords;
}

function routeBounds() {
  const points = CHECKPOINTS.map(({ lat, lon }) => geoToWorldXZ(lat, lon));
  const xs = points.map((p) => p.x);
  const zs = points.map((p) => p.z);
  return {
    minX: Math.min(...xs) - ROUTE_MARGIN_KM,
    maxX: Math.max(...xs) + ROUTE_MARGIN_KM,
    minZ: Math.min(...zs) - ROUTE_MARGIN_KM,
    maxZ: Math.max(...zs) + ROUTE_MARGIN_KM,
  };
}

function buildGeometry(field, segments) {
  const size = segments + 1;
  const bounds = routeBounds();
  const xs = stretchedAxis(-TERRAIN_WIDTH / 2, TERRAIN_WIDTH / 2, bounds.minX, bounds.maxX, segments, ROUTE_VERTEX_SHARE);
  const zs = stretchedAxis(-TERRAIN_DEPTH / 2, TERRAIN_DEPTH / 2, bounds.minZ, bounds.maxZ, segments, ROUTE_VERTEX_SHARE);

  const positions = new Float32Array(size * size * 3);
  const uvs = new Float32Array(size * size * 2);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const k = j * size + i;
      positions[k * 3] = xs[i];
      positions[k * 3 + 1] = elevationToWorldY(field.elevationAtWorld(xs[i], zs[j]));
      positions[k * 3 + 2] = zs[j];
      uvs[k * 2] = (xs[i] + TERRAIN_WIDTH / 2) / TERRAIN_WIDTH;
      uvs[k * 2 + 1] = (zs[j] + TERRAIN_DEPTH / 2) / TERRAIN_DEPTH;
    }
  }

  const indices = new Uint32Array(segments * segments * 6);
  let n = 0;
  for (let j = 0; j < segments; j++) {
    for (let i = 0; i < segments; i++) {
      const a = j * size + i;
      const b = a + 1;
      const c = a + size;
      const d = c + 1;
      indices[n++] = a;
      indices[n++] = c;
      indices[n++] = b;
      indices[n++] = b;
      indices[n++] = c;
      indices[n++] = d;
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new BufferAttribute(uvs, 2));
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.computeVertexNormals();
  return geometry;
}

function addVertexColors(geometry, field) {
  const positions = geometry.getAttribute("position");
  const normals = geometry.getAttribute("normal");
  const colors = new Float32Array(positions.count * 3);
  const color = [0, 0, 0];
  for (let k = 0; k < positions.count; k++) {
    const elevation = field.elevationAtWorld(positions.getX(k), positions.getZ(k));
    surfaceColor(color, elevation, normals.getY(k));
    colors.set(color, k * 3);
  }
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
}

function createTexture(data, width, height, anisotropy) {
  const texture = new DataTexture(data, width, height, RGBAFormat);
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createMaterialMaps({ width, height, normals, colors }, anisotropy) {
  const map = createTexture(colors, width, height, anisotropy);
  map.colorSpace = SRGBColorSpace;
  return { map, normalMap: createTexture(normals, width, height, anisotropy) };
}

export default function Terrain({ field, segments, shadows }) {
  // Per-pixel maps only add detail when the heightmap is finer than the mesh.
  // Until they arrive, and on coarse heightmaps, the mesh uses vertex shading.
  const surfaceMaps = useSurfaceMaps(field, field.depth === 16);
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = gl.capabilities.getMaxAnisotropy();

  const geometry = useMemo(() => {
    const result = buildGeometry(field, segments);
    addVertexColors(result, field);
    return result;
  }, [field, segments]);

  const maps = useMemo(
    () => surfaceMaps && createMaterialMaps(surfaceMaps, Math.min(8, maxAnisotropy)),
    [surfaceMaps, maxAnisotropy],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);
  // Shadows are only redrawn on demand (see Lighting), so a new mesh asks for one.
  useEffect(() => {
    gl.shadowMap.needsUpdate = true;
  }, [gl, geometry]);
  useEffect(
    () => () => {
      maps?.map.dispose();
      maps?.normalMap.dispose();
    },
    [maps],
  );

  // Three.js only compiles a new shader for a new material, so switching to
  // the maps needs a fresh one rather than new props on the old.
  return (
    <mesh geometry={geometry} castShadow={shadows} receiveShadow={shadows}>
      {maps ? (
        <meshStandardMaterial
          key="mapped"
          map={maps.map}
          normalMap={maps.normalMap}
          normalMapType={ObjectSpaceNormalMap}
          roughness={0.92}
          metalness={0}
        />
      ) : (
        <meshStandardMaterial key="vertex" vertexColors roughness={0.92} metalness={0} />
      )}
    </mesh>
  );
}
