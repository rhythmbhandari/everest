import { buildSurfaceMaps } from "./surfaceMaps.js";

self.onmessage = ({ data }) => {
  const maps = buildSurfaceMaps(data);
  self.postMessage(maps, [maps.normals.buffer, maps.colors.buffer]);
};
